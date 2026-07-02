import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import type { Produto } from "@/types/database.types";

export function produtosQueryKey(empresaId: string | null) {
  return ["produtos", empresaId] as const;
}

export function useProdutos() {
  const { empresaId } = useAuth();

  return useQuery({
    queryKey: produtosQueryKey(empresaId),
    queryFn: async () => {
      const { data, error } = await supabase.from("produtos").select("*").order("nome");
      if (error) throw error;
      return data as Produto[];
    },
    enabled: !!empresaId,
  });
}

export function useProduto(produtoId: string | undefined) {
  return useQuery({
    queryKey: ["produto", produtoId],
    queryFn: async () => {
      const { data, error } = await supabase.from("produtos").select("*").eq("id", produtoId).single();
      if (error) throw error;
      return data as Produto;
    },
    enabled: !!produtoId,
  });
}
