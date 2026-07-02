# Mini ERP

MVP de gestão para pequenas indústrias sem sistema hoje: estoque, PCP (ordens de produção) e financeiro, num único painel simples de usar (web + PWA instalável no celular).

Baseado em `Especificacao_MVP_MiniERP.docx`.

## Stack

- **Frontend**: React + TypeScript (Vite), Tailwind CSS, PWA (`vite-plugin-pwa`).
- **Backend**: Supabase (Postgres + Auth), multi-tenant via Row Level Security.
- **Dados**: React Query (`@tanstack/react-query`) + `@supabase/supabase-js`.

## Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou superior (este ambiente de desenvolvimento não tinha Node instalado — instale antes de rodar os comandos abaixo).
- Uma conta gratuita no [Supabase](https://supabase.com).

## Setup

1. Instale as dependências:
   ```
   npm install
   ```
2. Siga o passo a passo em [`supabase/README.md`](supabase/README.md) para criar o projeto Supabase, rodar o SQL (schema + RLS + funções) e desabilitar a confirmação de e-mail.
3. Copie `.env.example` para `.env` e preencha com a URL e a anon key do seu projeto Supabase.
4. Rode o app:
   ```
   npm run dev
   ```
5. Acesse `http://localhost:5173`, crie sua conta pela tela de cadastro e siga o roteiro de teste do `supabase/README.md`.

## Build de produção

```
npm run build
npm run preview
```

O build gera um PWA instalável (manifest + service worker via Workbox). Publique a pasta `dist/` em Vercel ou Netlify.

## Estrutura do projeto

```
src/
  auth/        autenticação (login, cadastro, contexto de sessão)
  layout/      shell da aplicação (sidebar, abas mobile, header)
  features/    uma pasta por tela: dashboard, estoque, produtos, pcp, financeiro
  lib/         cliente Supabase e React Query
  types/       tipos do banco e helpers de domínio (formatação, labels)
supabase/
  sql/         schema, RLS e funções RPC, para colar no SQL Editor do Supabase
  README.md    passo a passo de setup do backend
```

## Escopo do MVP

Ver seção 1.3 do documento de especificação para o que fica fora do MVP (reserva de estoque, nota fiscal, permissões granulares, etc.) — reservado para uma v2 após validação com clientes pagantes.
