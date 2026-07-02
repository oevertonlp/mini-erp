import { Session } from "@supabase/supabase-js";
import { createContext, ReactNode, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Usuario } from "@/types/database.types";

interface AuthContextValue {
  session: Session | null;
  usuario: Usuario | null;
  empresaId: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUsuario: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchUsuario(userId: string): Promise<Usuario | null> {
  const { data, error } = await supabase.from("usuarios").select("*").eq("id", userId).maybeSingle();
  if (error) {
    console.error("Erro ao buscar usuario:", error.message);
    return null;
  }
  return data as Usuario | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUsuario = useCallback(async (currentSession: Session | null) => {
    if (!currentSession) {
      setUsuario(null);
      return;
    }
    const u = await fetchUsuario(currentSession.user.id);
    setUsuario(u);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      await loadUsuario(data.session);
      if (mounted) setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setLoading(true);
      await loadUsuario(newSession);
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadUsuario]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUsuario(null);
  }, []);

  const refreshUsuario = useCallback(async () => {
    // Busca a sessao diretamente do client (nao do estado "session" do
    // React), que pode estar desatualizado numa closure antiga quando esta
    // funcao e chamada logo apos um signUp/RPC (condicao de corrida).
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadUsuario(data.session);
  }, [loadUsuario]);

  return (
    <AuthContext.Provider
      value={{
        session,
        usuario,
        empresaId: usuario?.empresa_id ?? null,
        loading,
        signOut,
        refreshUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
