import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import { produtosQueryKey } from "./useProdutos";
import { fichaTecnicaQueryKey } from "./useFichaTecnica";

export interface BomItemInput {
  id?: string;
  material_id: string;
  quantidade_por_unidade: number;
}

export interface SalvarProdutoInput {
  produtoId?: string;
  nome: string;
  itens: BomItemInput[];
}

export function useSaveProduto() {
  const { empresaId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SalvarProdutoInput) => {
      let produtoId = input.produtoId;

      if (produtoId) {
        const { error } = await supabase.from("produtos").update({ nome: input.nome }).eq("id", produtoId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("produtos")
          .insert({ empresa_id: empresaId, nome: input.nome })
          .select("id")
          .single();
        if (error) throw error;
        produtoId = data.id as string;
      }

      const { data: existentes, error: errExistentes } = await supabase
        .from("ficha_tecnica")
        .select("id")
        .eq("produto_id", produtoId);
      if (errExistentes) throw errExistentes;

      const idsAtuais = new Set(input.itens.filter((i) => i.id).map((i) => i.id as string));
      const idsParaExcluir = (existentes ?? []).map((r) => r.id).filter((id) => !idsAtuais.has(id));

      if (idsParaExcluir.length > 0) {
        const { error } = await supabase.from("ficha_tecnica").delete().in("id", idsParaExcluir);
        if (error) throw error;
      }

      for (const item of input.itens) {
        if (item.id) {
          const { error } = await supabase
            .from("ficha_tecnica")
            .update({ material_id: item.material_id, quantidade_por_unidade: item.quantidade_por_unidade })
            .eq("id", item.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("ficha_tecnica").insert({
            produto_id: produtoId,
            material_id: item.material_id,
            quantidade_por_unidade: item.quantidade_por_unidade,
          });
          if (error) throw error;
        }
      }

      return produtoId;
    },
    onSuccess: (produtoId) => {
      queryClient.invalidateQueries({ queryKey: produtosQueryKey(empresaId) });
      queryClient.invalidateQueries({ queryKey: fichaTecnicaQueryKey(produtoId) });
    },
  });
}
