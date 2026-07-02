import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { ordensQueryKey } from "./useOrdens";

export function useAtualizarStatusOrdem() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ordemId, status }: { ordemId: string; status: "em_producao" }) => {
      const { error } = await supabase.from("ordens_producao").update({ status }).eq("id", ordemId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordensQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
