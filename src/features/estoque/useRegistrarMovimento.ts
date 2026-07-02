import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { materiaisQueryKey } from "./useMateriais";
import type { OrigemMovimento, TipoMovimento } from "@/types/database.types";

export interface RegistrarMovimentoInput {
  material_id: string;
  tipo: TipoMovimento;
  quantidade: number;
  origem: Extract<OrigemMovimento, "manual" | "ajuste">;
}

export function useRegistrarMovimento() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegistrarMovimentoInput) => {
      const { error } = await supabase.rpc("registrar_movimento_estoque", {
        p_material_id: input.material_id,
        p_tipo: input.tipo,
        p_quantidade: input.quantidade,
        p_origem: input.origem,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materiaisQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: ["dashboard", empresaId] });
    },
  });
}
