import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/auth/useAuth";
import type { Material } from "@/types/database.types";

export function materiaisQueryKey(empresaId: string | null) {
  return ["materiais", empresaId] as const;
}

export function useMateriais() {
  const { empresaId } = useAuth();

  return useQuery({
    queryKey: materiaisQueryKey(empresaId),
    queryFn: async () => {
      const { data, error } = await supabase.from("materiais").select("*").order("nome");
      if (error) throw error;
      return data as Material[];
    },
    enabled: !!empresaId,
  });
}
