# Setup do Supabase

## 1. Criar o projeto

1. Crie uma conta e um novo projeto em https://supabase.com.
2. Anote a **Project URL** e a **anon public key** (Project Settings -> API).

## 2. Rodar o SQL, NESSA ORDEM

No painel do Supabase, abra o **SQL Editor** e rode os arquivos desta pasta, um de cada vez, nesta ordem:

1. `sql/001_schema.sql` — tabelas, indices, view de status calculado.
2. `sql/002_rls_policies.sql` — isolamento multi-tenant (Row Level Security).
3. `sql/003_functions_rpc.sql` — funcoes de negocio (signup, movimento de estoque, conclusao de OP).

`sql/004_seed_dev.sql` e opcional, so para popular dados de teste depois que voce ja tiver uma empresa cadastrada pelo app.

## 3. Desabilitar confirmacao de e-mail (recomendado para o MVP)

Para reduzir a friccao de cadastro (o publico-alvo quer implantacao quase instantanea, sem depender de entrega de e-mail):

1. Vá em **Authentication -> Providers -> Email**.
2. Desmarque **"Confirm email"**.

Isso nao pode ser feito via SQL, e um passo manual no painel.

## 4. Configurar o frontend

Copie `.env.example` (na raiz do projeto) para `.env` e preencha:

```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA-ANON-KEY-AQUI
```

**Use sempre a anon key. Nunca a service_role key no frontend** — ela ignora todas as policies de RLS.

## 5. Testar o fluxo ponta a ponta

1. Rode o app (`npm run dev`) e crie uma conta pela tela de cadastro (isso cria a empresa e o usuario via RPC `signup_empresa`).
2. Cadastre um material com saldo inicial (dê uma entrada de estoque).
3. Cadastre um produto com ficha tecnica usando esse material.
4. Crie uma ordem de producao para esse produto.
5. Tente concluir a OP pedindo mais do que o saldo disponivel — deve bloquear e listar o que falta.
6. Dê entrada de estoque suficiente e conclua a OP — o saldo do material deve cair automaticamente e um movimento com origem "producao" deve aparecer no historico.
7. Cadastre uma conta a pagar e uma a receber e confira o saldo projetado no Dashboard e no Financeiro.
