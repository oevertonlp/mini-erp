import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import type { ContaFinanceira, Material } from "@/types/database.types";
import type { OrdemComProduto } from "@/features/pcp/useOrdens";

export interface DashboardData {
  materiaisEmAlerta: Material[];
  ordensAbertasCount: number;
  ordensAtrasadas: OrdemComProduto[];
  saldoProjetado: number;
}

export function useDashboardData() {
  const { empresaId } = useAuth();

  return useQuery({
    queryKey: ["dashboard", empresaId],
    queryFn: async (): Promise<DashboardData> => {
      const [materiaisRes, ordensRes, contasRes] = await Promise.all([
        supabase.from("materiais").select("*").order("nome"),
        supabase.from("ordens_producao_view").select("*, produtos(nome)").order("data_prevista"),
        supabase.from("contas_financeiras").select("*"),
      ]);

      if (materiaisRes.error) throw materiaisRes.error;
      if (ordensRes.error) throw ordensRes.error;
      if (contasRes.error) throw contasRes.error;

      const materiais = materiaisRes.data as Material[];
      const ordens = ordensRes.data as unknown as OrdemComProduto[];
      const contas = contasRes.data as ContaFinanceira[];

      const materiaisEmAlerta = materiais.filter((m) => m.saldo_atual <= m.estoque_minimo);
      const ordensAbertasCount = ordens.filter((o) => o.status_calculado !== "concluida").length;
      const ordensAtrasadas = ordens.filter((o) => o.status_calculado === "atrasada");

      const totalReceber = contas.filter((c) => c.tipo === "receber" && !c.pago).reduce((s, c) => s + c.valor, 0);
      const totalPagar = contas.filter((c) => c.tipo === "pagar" && !c.pago).reduce((s, c) => s + c.valor, 0);

      return {
        materiaisEmAlerta,
        ordensAbertasCount,
        ordensAtrasadas,
        saldoProjetado: totalReceber - totalPagar,
      };
    },
    enabled: !!empresaId,
  });
}
