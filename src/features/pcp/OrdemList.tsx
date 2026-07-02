import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConcluirOPButton } from "./ConcluirOPButton";
import { useAtualizarStatusOrdem } from "./useAtualizarStatusOrdem";
import { STATUS_OP_BADGE_CLASS, STATUS_OP_LABEL, formatarData } from "@/types/domain";
import type { OrdemComProduto } from "./useOrdens";

export function OrdemList({ ordens }: { ordens: OrdemComProduto[] }) {
  const atualizarStatus = useAtualizarStatusOrdem();

  if (ordens.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">Nenhuma ordem de produção cadastrada ainda.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2.5">Produto</th>
            <th className="px-4 py-2.5">Quantidade</th>
            <th className="px-4 py-2.5">Status</th>
            <th className="px-4 py-2.5">Data prevista</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {ordens.map((op) => (
            <tr key={op.id}>
              <td className="px-4 py-2.5 font-medium text-slate-800">{op.produtos?.nome ?? "-"}</td>
              <td className="px-4 py-2.5">{op.quantidade}</td>
              <td className="px-4 py-2.5">
                <Badge className={STATUS_OP_BADGE_CLASS[op.status_calculado]}>
                  {STATUS_OP_LABEL[op.status_calculado]}
                </Badge>
              </td>
              <td className="px-4 py-2.5 text-slate-500">{formatarData(op.data_prevista)}</td>
              <td className="px-4 py-2.5">
                <div className="flex justify-end gap-2">
                  {op.status === "aberta" && (
                    <Button
                      variant="secondary"
                      onClick={() => atualizarStatus.mutate({ ordemId: op.id, status: "em_producao" })}
                      loading={atualizarStatus.isPending}
                    >
                      Iniciar produção
                    </Button>
                  )}
                  {op.status !== "concluida" && <ConcluirOPButton ordemId={op.id} />}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
