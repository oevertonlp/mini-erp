import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useAuth } from "./useAuth";

export function SignupPage() {
  const { session, loading: authLoading, refreshUsuario } = useAuth();
  const navigate = useNavigate();
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!authLoading && session) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password: senha,
    });

    if (signUpError) {
      setEnviando(false);
      setErro(signUpError.message);
      return;
    }

    if (!signUpData.session) {
      setEnviando(false);
      setErro(
        "Cadastro criado, mas a confirmação de e-mail está ativa no projeto Supabase. " +
          "Desative 'Confirm email' em Authentication > Providers > Email para liberar o acesso imediato."
      );
      return;
    }

    const { error: rpcError } = await supabase.rpc("signup_empresa", {
      p_nome_empresa: nomeEmpresa,
      p_nome_usuario: nomeUsuario,
    });

    if (rpcError) {
      setEnviando(false);
      setErro(rpcError.message);
      return;
    }

    await refreshUsuario();
    setEnviando(false);
    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-900">Criar sua empresa</h1>
        <p className="mb-6 text-sm text-slate-500">Leva menos de um minuto.</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {erro && <ErrorBanner message={erro} />}
          <Input
            label="Nome da empresa"
            required
            value={nomeEmpresa}
            onChange={(e) => setNomeEmpresa(e.target.value)}
          />
          <Input label="Seu nome" required value={nomeUsuario} onChange={(e) => setNomeUsuario(e.target.value)} />
          <Input
            label="E-mail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            label="Senha"
            type="password"
            required
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="new-password"
          />
          <Button type="submit" loading={enviando} className="mt-2 w-full">
            Criar conta
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
