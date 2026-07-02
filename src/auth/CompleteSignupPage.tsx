import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ErrorBanner";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "./useAuth";

// Cobre o caso de sessao "orfa": usuario autenticado no Supabase Auth
// mas sem linha correspondente em "usuarios" (ex.: fechou a aba entre o
// signUp e a chamada da RPC signup_empresa). Deixa completar o cadastro
// sem precisar criar uma conta nova.
export function CompleteSignupPage() {
  const { session, usuario, loading, refreshUsuario, signOut } = useAuth();
  const navigate = useNavigate();
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (loading) {
    return <LoadingSpinner label="Carregando..." />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (usuario) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);

    const { error } = await supabase.rpc("signup_empresa", {
      p_nome_empresa: nomeEmpresa,
      p_nome_usuario: nomeUsuario,
    });

    if (error) {
      setEnviando(false);
      setErro(error.message);
      return;
    }

    await refreshUsuario();
    setEnviando(false);
    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-900">Finalizar cadastro</h1>
        <p className="mb-6 text-sm text-slate-500">
          Sua conta foi criada, mas falta cadastrar os dados da empresa.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {erro && <ErrorBanner message={erro} />}
          <Input
            label="Nome da empresa"
            required
            value={nomeEmpresa}
            onChange={(e) => setNomeEmpresa(e.target.value)}
          />
          <Input label="Seu nome" required value={nomeUsuario} onChange={(e) => setNomeUsuario(e.target.value)} />
          <Button type="submit" loading={enviando} className="mt-2 w-full">
            Concluir
          </Button>
        </form>
        <button onClick={() => signOut()} className="mt-4 w-full text-center text-sm text-slate-400 hover:underline">
          Sair
        </button>
      </div>
    </div>
  );
}
