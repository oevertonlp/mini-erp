-- Mini ERP - 003 - Funcoes RPC
-- Rode depois de 001_schema.sql e 002_rls_policies.sql.
--
-- Todas as funcoes abaixo sao SECURITY DEFINER: rodam ignorando RLS das
-- tabelas internamente, entao cada uma revalida manualmente que os IDs
-- recebidos pertencem a empresa do usuario chamador antes de escrever.

-- ============================================================
-- signup_empresa: chamada pelo frontend logo apos supabase.auth.signUp,
-- ja com sessao ativa (auth.uid() disponivel). Cria a empresa e o
-- registro em usuarios vinculado ao usuario recem-criado.
-- ============================================================
create or replace function signup_empresa(p_nome_empresa text, p_nome_usuario text)
returns table(empresa_id uuid, usuario_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_empresa_id uuid;
begin
  if v_uid is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  if exists (select 1 from usuarios u where u.id = v_uid) then
    raise exception 'Este usuario ja possui uma empresa cadastrada.';
  end if;

  select email into v_email from auth.users where id = v_uid;

  insert into empresas (nome) values (p_nome_empresa)
  returning id into v_empresa_id;

  insert into usuarios (id, empresa_id, nome, email)
  values (v_uid, v_empresa_id, p_nome_usuario, coalesce(v_email, ''));

  return query select v_empresa_id, v_uid;
end;
$$;

grant execute on function signup_empresa(text, text) to authenticated;

-- ============================================================
-- registrar_movimento_estoque: entrada/saida manual ou ajuste.
-- origem 'producao' e reservada para concluir_ordem_producao.
-- Faz lock de linha no material (FOR UPDATE) para evitar race
-- condition entre movimentacoes concorrentes do mesmo material.
-- ============================================================
create or replace function registrar_movimento_estoque(
  p_material_id uuid,
  p_tipo text,
  p_quantidade numeric,
  p_origem text
)
returns movimentos_estoque
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id uuid := auth_empresa_id();
  v_material materiais%rowtype;
  v_novo_saldo numeric;
  v_movimento movimentos_estoque%rowtype;
begin
  if v_empresa_id is null then
    raise exception 'Usuario sem empresa associada.';
  end if;

  if p_tipo not in ('entrada', 'saida') then
    raise exception 'Tipo de movimento invalido: %', p_tipo;
  end if;

  if p_origem not in ('manual', 'ajuste') then
    raise exception 'Origem invalida para movimento manual: %', p_origem;
  end if;

  if p_quantidade is null or p_quantidade <= 0 then
    raise exception 'Quantidade deve ser maior que zero.';
  end if;

  select * into v_material
  from materiais
  where id = p_material_id
  for update;

  if not found or v_material.empresa_id <> v_empresa_id then
    raise exception 'Material nao encontrado.';
  end if;

  if p_tipo = 'entrada' then
    v_novo_saldo := v_material.saldo_atual + p_quantidade;
  else
    v_novo_saldo := v_material.saldo_atual - p_quantidade;
    if v_novo_saldo < 0 then
      raise exception 'Saldo insuficiente: disponivel %, solicitado %', v_material.saldo_atual, p_quantidade;
    end if;
  end if;

  update materiais set saldo_atual = v_novo_saldo where id = p_material_id;

  insert into movimentos_estoque (material_id, tipo, quantidade, origem, data)
  values (p_material_id, p_tipo, p_quantidade, p_origem, now())
  returning * into v_movimento;

  return v_movimento;
end;
$$;

grant execute on function registrar_movimento_estoque(uuid, text, numeric, text) to authenticated;

-- ============================================================
-- concluir_ordem_producao: funcao mais critica do sistema.
-- Verifica atomicamente se ha saldo suficiente de cada material da
-- ficha tecnica; se faltar algo, bloqueia e retorna a lista de faltas
-- SEM escrever nada. Se houver saldo para tudo, da baixa em cada
-- material, registra os movimentos (origem 'producao') e conclui a OP.
-- Tudo dentro da transacao implicita da chamada RPC -> atomico.
-- ============================================================
create or replace function concluir_ordem_producao(p_op_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id uuid := auth_empresa_id();
  v_op ordens_producao%rowtype;
  v_tem_ficha boolean;
  v_faltas jsonb := '[]'::jsonb;
  v_item record;
  v_necessario numeric;
begin
  if v_empresa_id is null then
    raise exception 'Usuario sem empresa associada.';
  end if;

  select * into v_op
  from ordens_producao
  where id = p_op_id
  for update;

  if not found or v_op.empresa_id <> v_empresa_id then
    raise exception 'Ordem de producao nao encontrada.';
  end if;

  if v_op.status = 'concluida' then
    raise exception 'Ordem de producao ja esta concluida.';
  end if;

  select exists (
    select 1 from ficha_tecnica where produto_id = v_op.produto_id
  ) into v_tem_ficha;

  if not v_tem_ficha then
    raise exception 'Produto sem ficha tecnica cadastrada.';
  end if;

  -- Passo 1: lock ordenado por material_id (evita deadlock entre OPs
  -- concorrentes que compartilham materiais) + calculo de faltas.
  -- Nada e escrito ainda nesta etapa.
  for v_item in
    select ft.material_id, ft.quantidade_por_unidade, m.nome as material_nome, m.saldo_atual
    from ficha_tecnica ft
    join materiais m on m.id = ft.material_id
    where ft.produto_id = v_op.produto_id
    order by ft.material_id
    for update of m
  loop
    v_necessario := v_item.quantidade_por_unidade * v_op.quantidade;
    if v_item.saldo_atual < v_necessario then
      v_faltas := v_faltas || jsonb_build_object(
        'material_id', v_item.material_id,
        'material_nome', v_item.material_nome,
        'necessario', v_necessario,
        'disponivel', v_item.saldo_atual,
        'faltante', v_necessario - v_item.saldo_atual
      );
    end if;
  end loop;

  if jsonb_array_length(v_faltas) > 0 then
    return jsonb_build_object('sucesso', false, 'faltas', v_faltas);
  end if;

  -- Passo 2: saldo suficiente para tudo -> baixa efetiva.
  -- Os materiais ja estao lockados pela mesma transacao (passo 1).
  for v_item in
    select ft.material_id, ft.quantidade_por_unidade
    from ficha_tecnica ft
    where ft.produto_id = v_op.produto_id
    order by ft.material_id
  loop
    v_necessario := v_item.quantidade_por_unidade * v_op.quantidade;

    update materiais
    set saldo_atual = saldo_atual - v_necessario
    where id = v_item.material_id;

    insert into movimentos_estoque (material_id, tipo, quantidade, origem, referencia_op_id, data)
    values (v_item.material_id, 'saida', v_necessario, 'producao', v_op.id, now());
  end loop;

  update ordens_producao
  set status = 'concluida', data_conclusao = now()
  where id = v_op.id;

  return jsonb_build_object('sucesso', true, 'op_id', v_op.id);
end;
$$;

grant execute on function concluir_ordem_producao(uuid) to authenticated;

-- ============================================================
-- Trigger de defesa em profundidade: uma OP concluida nunca pode ser
-- alterada de novo, mesmo por chamadas futuras feitas com a
-- service_role key (que ignora RLS mas nao ignora triggers).
-- ============================================================
create or replace function bloquear_edicao_op_concluida()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'concluida' then
    raise exception 'Ordem de producao concluida nao pode ser alterada.';
  end if;
  return new;
end;
$$;

create trigger trg_bloquear_edicao_op_concluida
  before update on ordens_producao
  for each row
  execute function bloquear_edicao_op_concluida();
