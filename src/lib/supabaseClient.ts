import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    "VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY nao configurados. " +
      "Copie .env.example para .env e preencha com os dados do seu projeto Supabase."
  );
}

// createClient lanca excecao sincrona se receber uma URL vazia/invalida, o
// que quebraria toda a arvore de modulos antes do React conseguir
// renderizar. Usamos um placeholder valido quando nao configurado, e a
// tela de aviso (ver App.tsx) impede que qualquer chamada real seja feita
// antes do .env estar preenchido.
export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co",
  isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key"
);
