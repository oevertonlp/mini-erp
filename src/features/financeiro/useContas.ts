import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import type { ContaFinanceira } from "@/types/database.types";

export function contasQueryKey(empresaId: string | null) {
  return ["contas", empresaId] as const;
}

export function useContas() {
  const { empresaId } = useAuth();

  return useQuery({
    queryKey: contasQueryKey(empresaId),
    queryFn: async () => {
      const { data, error } = await supabase.from("contas_financeiras").select("*").order("data_vencimento");
      if (error) throw error;
      return data as ContaFinanceira[];
    },
    enabled: !!empresaId,
  });
}
