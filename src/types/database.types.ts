// Tipos manuais espelhando o schema em supabase/sql/001_schema.sql.
// Se um dia o projeto Supabase existir e voce quiser gerar tipos
// automaticamente, pode substituir este arquivo por:
//   supabase gen types typescript --project-id SEU_PROJETO > src/types/database.types.ts

export interface Empresa {
  id: string;
  nome: string;
  plano: string;
  criado_em: string;
}

export interface Usuario {
  id: string;
  empresa_id: string;
  nome: string;
  email: string;
  papel: "admin";
  criado_em: string;
}

export interface Material {
  id: string;
  empresa_id: string;
  nome: string;
  unidade: string;
  saldo_atual: number;
  estoque_minimo: number;
  criado_em: string;
}

export type TipoMovimento = "entrada" | "saida";
export type OrigemMovimento = "manual" | "producao" | "ajuste";

export interface MovimentoEstoque {
  id: string;
  material_id: string;
  tipo: TipoMovimento;
  quantidade: number;
  origem: OrigemMovimento;
  referencia_op_id: string | null;
  data: string;
}

export interface Produto {
  id: string;
  empresa_id: string;
  nome: string;
  criado_em: string;
}

export interface FichaTecnicaItem {
  id: string;
  produto_id: string;
  material_id: string;
  quantidade_por_unidade: number;
}

export type StatusOrdemProducao = "aberta" | "em_producao" | "concluida";
export type StatusOrdemProducaoCalculado = StatusOrdemProducao | "atrasada";

export interface OrdemProducao {
  id: string;
  empresa_id: string;
  produto_id: string;
  quantidade: number;
  status: StatusOrdemProducao;
  data_prevista: string;
  data_conclusao: string | null;
  criado_em: string;
}

export interface OrdemProducaoView extends OrdemProducao {
  status_calculado: StatusOrdemProducaoCalculado;
}

export type TipoContaFinanceira = "pagar" | "receber";

export interface ContaFinanceira {
  id: string;
  empresa_id: string;
  tipo: TipoContaFinanceira;
  descricao: string;
  valor: number;
  data_vencimento: string;
  pago: boolean;
  criado_em: string;
}

// ---------------------------------------------------------------
// Retorno das funcoes RPC
// ---------------------------------------------------------------

export interface SignupEmpresaResult {
  empresa_id: string;
  usuario_id: string;
}

export interface FaltaMaterial {
  material_id: string;
  material_nome: string;
  necessario: number;
  disponivel: number;
  faltante: number;
}

export type ConcluirOrdemResult =
  | { sucesso: true; op_id: string }
  | { sucesso: false; faltas: FaltaMaterial[] };
