-- Mini ERP - 001 - Schema
-- Rode este arquivo primeiro no SQL Editor do Supabase.

create extension if not exists pgcrypto;

-- ============================================================
-- empresas (tenant)
-- ============================================================
create table empresas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  plano text not null default 'trial',
  criado_em timestamptz not null default now()
);

-- ============================================================
-- usuarios
-- id = mesmo id de auth.users, preenchido pela RPC signup_empresa
-- ============================================================
create table usuarios (
  id uuid primary key,
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  email text not null,
  papel text not null default 'admin' check (papel in ('admin')),
  criado_em timestamptz not null default now()
);
create index idx_usuarios_empresa_id on usuarios(empresa_id);

-- ============================================================
-- materiais
-- ============================================================
create table materiais (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  unidade text not null,
  saldo_atual numeric not null default 0 check (saldo_atual >= 0),
  estoque_minimo numeric not null default 0 check (estoque_minimo >= 0),
  criado_em timestamptz not null default now()
);
create index idx_materiais_empresa_id on materiais(empresa_id);

-- ============================================================
-- produtos
-- ============================================================
create table produtos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  criado_em timestamptz not null default now()
);
create index idx_produtos_empresa_id on produtos(empresa_id);

-- ============================================================
-- ficha_tecnica (BOM)
-- sem empresa_id direto: isolamento via join com produtos/materiais
-- on delete restrict em material_id: impede excluir material em uso numa BOM
-- ============================================================
create table ficha_tecnica (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references produtos(id) on delete cascade,
  material_id uuid not null references materiais(id) on delete restrict,
  quantidade_por_unidade numeric not null check (quantidade_por_unidade > 0),
  unique (produto_id, material_id)
);
create index idx_ficha_tecnica_produto_id on ficha_tecnica(produto_id);
create index idx_ficha_tecnica_material_id on ficha_tecnica(material_id);

-- ============================================================
-- ordens_producao
-- status "atrasada" NUNCA e gravado aqui - e calculado (ver view abaixo)
-- ============================================================
create table ordens_producao (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  produto_id uuid not null references produtos(id) on delete restrict,
  quantidade numeric not null check (quantidade > 0),
  status text not null default 'aberta' check (status in ('aberta', 'em_producao', 'concluida')),
  data_prevista date not null,
  data_conclusao timestamptz,
  criado_em timestamptz not null default now()
);
create index idx_ordens_producao_empresa_id on ordens_producao(empresa_id);
create index idx_ordens_producao_produto_id on ordens_producao(produto_id);
create index idx_ordens_producao_status on ordens_producao(status);

-- View com status calculado ("atrasada"), fonte unica de verdade usada
-- tanto pelo Dashboard quanto pelo PCP. security_invoker garante que a
-- view respeita a RLS de quem consulta, e nao do dono da view.
create view ordens_producao_view
  with (security_invoker = true) as
  select
    op.*,
    case
      when op.status <> 'concluida' and op.data_prevista < current_date then 'atrasada'
      else op.status
    end as status_calculado
  from ordens_producao op;

-- ============================================================
-- movimentos_estoque
-- sem empresa_id direto: isolamento via join com materiais
-- criada depois de ordens_producao por causa do FK referencia_op_id
-- ============================================================
create table movimentos_estoque (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references materiais(id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'saida')),
  quantidade numeric not null check (quantidade > 0),
  origem text not null check (origem in ('manual', 'producao', 'ajuste')),
  referencia_op_id uuid references ordens_producao(id) on delete set null,
  data timestamptz not null default now()
);
create index idx_movimentos_material_id on movimentos_estoque(material_id);
create index idx_movimentos_referencia_op_id on movimentos_estoque(referencia_op_id) where referencia_op_id is not null;

-- ============================================================
-- contas_financeiras
-- ============================================================
create table contas_financeiras (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  tipo text not null check (tipo in ('pagar', 'receber')),
  descricao text not null,
  valor numeric not null check (valor > 0),
  data_vencimento date not null,
  pago boolean not null default false,
  criado_em timestamptz not null default now()
);
create index idx_contas_financeiras_empresa_id on contas_financeiras(empresa_id);
create index idx_contas_financeiras_tipo_pago on contas_financeiras(empresa_id, tipo, pago);
