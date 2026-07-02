import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { contasQueryKey } from "./useContas";
import type { TipoContaFinanceira } from "@/types/database.types";

export interface SalvarContaInput {
  id?: string;
  tipo: TipoContaFinanceira;
  descricao: string;
  valor: number;
  data_vencimento: string;
}

export function useSaveConta() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SalvarContaInput) => {
      if (input.id) {
        const { error } = await supabase
          .from("contas_financeiras")
          .update({
            tipo: input.tipo,
            descricao: input.descricao,
            valor: input.valor,
            data_vencimento: input.data_vencimento,
          })
          .eq("id", input.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("contas_financeiras").insert({
        empresa_id: empresaId,
        tipo: input.tipo,
        descricao: input.descricao,
        valor: input.valor,
        data_vencimento: input.data_vencimento,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contasQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
