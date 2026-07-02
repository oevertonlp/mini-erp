-- Mini ERP - 002 - RLS multi-tenant
-- Rode depois de 001_schema.sql.
--
-- IMPORTANTE: o frontend deve usar sempre a "anon key" do Supabase.
-- A "service_role key" ignora RLS totalmente e nunca deve ser usada no
-- app cliente (web/mobile) - so em ambientes de servidor confiaveis.

-- ============================================================
-- Funcao auxiliar: empresa do usuario autenticado
-- SECURITY DEFINER para nao recursar a propria RLS de "usuarios"
-- quando chamada de dentro de uma policy de "usuarios".
-- ============================================================
create or replace function auth_empresa_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select empresa_id from usuarios where id = auth.uid()
$$;

-- ============================================================
-- Habilitar RLS em todas as tabelas
-- ============================================================
alter table empresas enable row level security;
alter table usuarios enable row level security;
alter table materiais enable row level security;
alter table produtos enable row level security;
alter table ficha_tecnica enable row level security;
alter table ordens_producao enable row level security;
alter table movimentos_estoque enable row level security;
alter table contas_financeiras enable row level security;

-- ============================================================
-- empresas: apenas leitura da propria empresa.
-- Criacao ocorre so via RPC signup_empresa (SECURITY DEFINER).
-- ============================================================
create policy empresas_select on empresas
  for select using (id = auth_empresa_id());

-- ============================================================
-- usuarios: leitura por empresa, update apenas do proprio registro.
-- Sem insert direto (so via RPC signup_empresa). Sem delete no MVP.
-- ============================================================
create policy usuarios_select on usuarios
  for select using (empresa_id = auth_empresa_id());

create policy usuarios_update_self on usuarios
  for update using (id = auth.uid())
  with check (id = auth.uid() and empresa_id = auth_empresa_id());

-- ============================================================
-- materiais
-- Nota: a policy de update permite alterar qualquer coluna, incluindo
-- saldo_atual, via Postgrest direto. Por convencao, o frontend NUNCA
-- inclui saldo_atual num update comum (so nome/unidade/estoque_minimo) -
-- toda alteracao de saldo passa pelas RPCs registrar_movimento_estoque
-- e concluir_ordem_producao.
-- ============================================================
create policy materiais_select on materiais
  for select using (empresa_id = auth_empresa_id());
create policy materiais_insert on materiais
  for insert with check (empresa_id = auth_empresa_id());
create policy materiais_update on materiais
  for update using (empresa_id = auth_empresa_id()) with check (empresa_id = auth_empresa_id());
create policy materiais_delete on materiais
  for delete using (empresa_id = auth_empresa_id());

-- ============================================================
-- produtos
-- ============================================================
create policy produtos_select on produtos
  for select using (empresa_id = auth_empresa_id());
create policy produtos_insert on produtos
  for insert with check (empresa_id = auth_empresa_id());
create policy produtos_update on produtos
  for update using (empresa_id = auth_empresa_id()) with check (empresa_id = auth_empresa_id());
create policy produtos_delete on produtos
  for delete using (empresa_id = auth_empresa_id());

-- ============================================================
-- ficha_tecnica: sem empresa_id direto - isolar via join com
-- produtos (dono da linha) e materiais (garantir que o material
-- vinculado tambem pertence a mesma empresa).
-- ============================================================
create policy ficha_tecnica_select on ficha_tecnica
  for select using (
    exists (select 1 from produtos p where p.id = ficha_tecnica.produto_id and p.empresa_id = auth_empresa_id())
  );
create policy ficha_tecnica_insert on ficha_tecnica
  for insert with check (
    exists (select 1 from produtos p where p.id = ficha_tecnica.produto_id and p.empresa_id = auth_empresa_id())
    and exists (select 1 from materiais m where m.id = ficha_tecnica.material_id and m.empresa_id = auth_empresa_id())
  );
create policy ficha_tecnica_update on ficha_tecnica
  for update using (
    exists (select 1 from produtos p where p.id = ficha_tecnica.produto_id and p.empresa_id = auth_empresa_id())
  ) with check (
    exists (select 1 from produtos p where p.id = ficha_tecnica.produto_id and p.empresa_id = auth_empresa_id())
    and exists (select 1 from materiais m where m.id = ficha_tecnica.material_id and m.empresa_id = auth_empresa_id())
  );
create policy ficha_tecnica_delete on ficha_tecnica
  for delete using (
    exists (select 1 from produtos p where p.id = ficha_tecnica.produto_id and p.empresa_id = auth_empresa_id())
  );

-- ============================================================
-- ordens_producao
-- update: "using" so deixa elegiveis linhas com status <> 'concluida',
-- o que implementa "OP concluida nao pode ser reaberta/editada" direto
-- na policy para updates feitos pelo frontend (ex.: aberta -> em_producao).
-- A conclusao em si (status = 'concluida') acontece dentro da RPC
-- concluir_ordem_producao (SECURITY DEFINER, ignora RLS). Sem delete no MVP.
-- ============================================================
create policy ordens_producao_select on ordens_producao
  for select using (empresa_id = auth_empresa_id());
create policy ordens_producao_insert on ordens_producao
  for insert with check (
    empresa_id = auth_empresa_id()
    and exists (select 1 from produtos p where p.id = produto_id and p.empresa_id = auth_empresa_id())
  );
create policy ordens_producao_update on ordens_producao
  for update
  using (empresa_id = auth_empresa_id() and status <> 'concluida')
  with check (empresa_id = auth_empresa_id());

-- ============================================================
-- movimentos_estoque: sem empresa_id direto - isolar via join com
-- materiais. Apenas SELECT e liberado para usuarios comuns; todo INSERT
-- acontece exclusivamente atraves das RPCs (registrar_movimento_estoque
-- e concluir_ordem_producao), que sao SECURITY DEFINER.
-- ============================================================
create policy movimentos_estoque_select on movimentos_estoque
  for select using (
    exists (select 1 from materiais m where m.id = movimentos_estoque.material_id and m.empresa_id = auth_empresa_id())
  );

-- ============================================================
-- contas_financeiras
-- ============================================================
create policy contas_financeiras_select on contas_financeiras
  for select using (empresa_id = auth_empresa_id());
create policy contas_financeiras_insert on contas_financeiras
  for insert with check (empresa_id = auth_empresa_id());
create policy contas_financeiras_update on contas_financeiras
  for update using (empresa_id = auth_empresa_id()) with check (empresa_id = auth_empresa_id());
create policy contas_financeiras_delete on contas_financeiras
  for delete using (empresa_id = auth_empresa_id());
