import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { materiaisQueryKey } from "./useMateriais";

export function useDeleteMaterial() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (materialId: string) => {
      const { error } = await supabase.from("materiais").delete().eq("id", materialId);
      if (error) {
        if (error.code === "23503") {
          throw new Error("Este material está em uso na ficha técnica de um produto e não pode ser excluído.");
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materiaisQueryKey(empresaId) });
    },
  });
}
