import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";

export interface FichaTecnicaItemComMaterial {
  id: string;
  produto_id: string;
  material_id: string;
  quantidade_por_unidade: number;
  materiais: { nome: string; unidade: string } | null;
}

export function fichaTecnicaQueryKey(produtoId: string | undefined) {
  return ["ficha_tecnica", produtoId] as const;
}

export function useFichaTecnica(produtoId: string | undefined) {
  return useQuery({
    queryKey: fichaTecnicaQueryKey(produtoId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ficha_tecnica")
        .select("id, produto_id, material_id, quantidade_por_unidade, materiais(nome, unidade)")
        .eq("produto_id", produtoId)
        .order("id");
      if (error) throw error;
      return data as unknown as FichaTecnicaItemComMaterial[];
    },
    enabled: !!produtoId,
  });
}
