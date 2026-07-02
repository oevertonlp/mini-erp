import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { ordensQueryKey } from "./useOrdens";
import { materiaisQueryKey } from "@/features/estoque/useMateriais";
import type { ConcluirOrdemResult } from "@/types/database.types";

export function useConcluirOrdem() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ordemId: string) => {
      const { data, error } = await supabase.rpc("concluir_ordem_producao", { p_op_id: ordemId });
      if (error) throw error;
      return data as ConcluirOrdemResult;
    },
    onSuccess: (resultado) => {
      if (resultado.sucesso) {
        queryClient.invalidateQueries({ queryKey: ordensQueryKey(empresaId) });
        queryClient.invalidateQueries({ queryKey: materiaisQueryKey(empresaId) });
        queryClient.invalidateQueries({ queryKey: ["movimentos", empresaId] });
        queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
      }
    },
  });
}
