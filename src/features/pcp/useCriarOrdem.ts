import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { ordensQueryKey } from "./useOrdens";

export interface CriarOrdemInput {
  produto_id: string;
  quantidade: number;
  data_prevista: string;
}

export function useCriarOrdem() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CriarOrdemInput) => {
      const { error } = await supabase.from("ordens_producao").insert({
        empresa_id: empresaId,
        produto_id: input.produto_id,
        quantidade: input.quantidade,
        data_prevista: input.data_prevista,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordensQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
