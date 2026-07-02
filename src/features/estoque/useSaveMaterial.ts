import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { materiaisQueryKey } from "./useMateriais";

export interface SalvarMaterialInput {
  id?: string;
  nome: string;
  unidade: string;
  estoque_minimo: number;
}

export function useSaveMaterial() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SalvarMaterialInput) => {
      if (input.id) {
        const { error } = await supabase
          .from("materiais")
          .update({ nome: input.nome, unidade: input.unidade, estoque_minimo: input.estoque_minimo })
          .eq("id", input.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("materiais").insert({
        empresa_id: empresaId,
        nome: input.nome,
        unidade: input.unidade,
        estoque_minimo: input.estoque_minimo,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materiaisQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
