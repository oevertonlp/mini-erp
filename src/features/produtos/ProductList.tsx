import { Link } from "react-router-dom";
import type { Produto } from "@/types/database.types";

export function ProductList({ produtos }: { produtos: Produto[] }) {
  if (produtos.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">Nenhum produto cadastrado ainda.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <ul className="divide-y divide-slate-100">
        {produtos.map((p) => (
          <li key={p.id}>
            <Link to={`/produtos/${p.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
              <span className="font-medium text-slate-800">{p.nome}</span>
              <span className="text-sm text-slate-400">Editar →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
