import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import type { OrdemProducaoView } from "@/types/database.types";

export interface OrdemComProduto extends OrdemProducaoView {
  produtos: { nome: string } | null;
}

export function ordensQueryKey(empresaId: string | null) {
  return ["ordens", empresaId] as const;
}

export function useOrdens() {
  const { empresaId } = useAuth();

  return useQuery({
    queryKey: ordensQueryKey(empresaId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ordens_producao_view")
        .select("*, produtos(nome)")
        .order("data_prevista");
      if (error) throw error;
      return data as unknown as OrdemComProduto[];
    },
    enabled: !!empresaId,
  });
}
