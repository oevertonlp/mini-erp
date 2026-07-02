import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { contasQueryKey } from "./useContas";

export function useMarcarPago() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ contaId, pago }: { contaId: string; pago: boolean }) => {
      const { error } = await supabase.from("contas_financeiras").update({ pago }).eq("id", contaId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contasQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
