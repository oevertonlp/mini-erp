import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { formatarData } from "@/types/domain";
import type { OrdemComProduto } from "@/features/pcp/useOrdens";

export function LateOrdersList({ ordens }: { ordens: OrdemComProduto[] }) {
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Ordens atrasadas</h2>
        <Link to="/pcp" className="text-xs font-medium text-brand-600 hover:underline">
          ver PCP →
        </Link>
      </div>
      {ordens.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhuma ordem atrasada. 🎉</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {ordens.map((op) => (
            <li key={op.id} className="flex justify-between text-sm">
              <span className="text-slate-700">
                {op.produtos?.nome} ({op.quantidade})
              </span>
              <span className="text-red-700">prevista: {formatarData(op.data_prevista)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
