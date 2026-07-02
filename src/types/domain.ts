import type { StatusOrdemProducaoCalculado, TipoContaFinanceira, TipoMovimento } from "./database.types";

export const STATUS_OP_LABEL: Record<StatusOrdemProducaoCalculado, string> = {
  aberta: "Aberta",
  em_producao: "Em produção",
  concluida: "Concluída",
  atrasada: "Atrasada",
};

export const STATUS_OP_BADGE_CLASS: Record<StatusOrdemProducaoCalculado, string> = {
  aberta: "bg-slate-100 text-slate-700",
  em_producao: "bg-blue-100 text-blue-700",
  concluida: "bg-green-100 text-green-700",
  atrasada: "bg-red-100 text-red-700",
};

export const TIPO_MOVIMENTO_LABEL: Record<TipoMovimento, string> = {
  entrada: "Entrada",
  saida: "Saída",
};

export const TIPO_CONTA_LABEL: Record<TipoContaFinanceira, string> = {
  pagar: "A pagar",
  receber: "A receber",
};

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarData(data: string): string {
  const [ano, mes, dia] = data.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(dataHora: string): string {
  return new Date(dataHora).toLocaleString("pt-BR");
}
