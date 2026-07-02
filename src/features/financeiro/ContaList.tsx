import { Button } from "@/components/ui/Button";
import { useMarcarPago } from "./useMarcarPago";
import { formatarData, formatarMoeda } from "@/types/domain";
import type { ContaFinanceira, TipoContaFinanceira } from "@/types/database.types";

interface ContaListProps {
  contas: ContaFinanceira[];
  tipo: TipoContaFinanceira;
}

export function ContaList({ contas, tipo }: ContaListProps) {
  const marcarPago = useMarcarPago();
  const filtradas = contas.filter((c) => c.tipo === tipo);

  if (filtradas.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        Nenhuma conta {tipo === "pagar" ? "a pagar" : "a receber"} cadastrada.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2.5">Descrição</th>
            <th className="px-4 py-2.5">Valor</th>
            <th className="px-4 py-2.5">Vencimento</th>
            <th className="px-4 py-2.5">Situação</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtradas.map((c) => (
            <tr key={c.id} className={c.pago ? "opacity-60" : ""}>
              <td className="px-4 py-2.5 font-medium text-slate-800">{c.descricao}</td>
              <td className="px-4 py-2.5">{formatarMoeda(c.valor)}</td>
              <td className="px-4 py-2.5 text-slate-500">{formatarData(c.data_vencimento)}</td>
              <td className="px-4 py-2.5">
                {c.pago ? (tipo === "pagar" ? "Pago" : "Recebido") : "Pendente"}
              </td>
              <td className="px-4 py-2.5 text-right">
                <Button
                  variant="secondary"
                  loading={marcarPago.isPending}
                  onClick={() => marcarPago.mutate({ contaId: c.id, pago: !c.pago })}
                >
                  {c.pago ? "Desfazer" : tipo === "pagar" ? "Marcar como paga" : "Marcar como recebida"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
