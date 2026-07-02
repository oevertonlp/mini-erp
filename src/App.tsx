import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { AppRoutes } from "./routes";

function ConfigMissingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <h1 className="mb-2 text-lg font-bold">Configuração pendente</h1>
        <p className="mb-2">
          As variáveis <code className="font-mono">VITE_SUPABASE_URL</code> e{" "}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> não estão definidas.
        </p>
        <p>
          Copie <code className="font-mono">.env.example</code> para <code className="font-mono">.env</code>,
          preencha com os dados do seu projeto Supabase (veja{" "}
          <code className="font-mono">supabase/README.md</code>) e reinicie o servidor.
        </p>
      </div>
    </div>
  );
}

export function App() {
  if (!isSupabaseConfigured) {
    return <ConfigMissingScreen />;
  }
  return <AppRoutes />;
}
