import { useAuth } from "@/auth/useAuth";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { usuario, signOut } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-6">
      <div>
        <p className="text-sm font-semibold text-slate-900">{usuario?.nome}</p>
      </div>
      <Button variant="ghost" onClick={() => signOut()}>
        Sair
      </Button>
    </header>
  );
}
