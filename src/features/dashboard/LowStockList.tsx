import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import type { Material } from "@/types/database.types";

export function LowStockList({ materiais }: { materiais: Material[] }) {
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Estoque baixo</h2>
        <Link to="/estoque" className="text-xs font-medium text-brand-600 hover:underline">
          ver estoque →
        </Link>
      </div>
      {materiais.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhum material em alerta. 🎉</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {materiais.map((m) => (
            <li key={m.id} className="flex justify-between text-sm">
              <span className="text-slate-700">{m.nome}</span>
              <span className="text-red-700">
                {m.saldo_atual} / mín. {m.estoque_minimo} {m.unidade}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
