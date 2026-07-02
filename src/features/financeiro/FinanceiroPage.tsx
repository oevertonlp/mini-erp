import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { formatarMoeda } from "@/types/domain";
import { useContas } from "./useContas";
import { ContaList } from "./ContaList";
import { ContaFormModal } from "./ContaFormModal";
import type { TipoContaFinanceira } from "@/types/database.types";

export function FinanceiroPage() {
  const { data: contas, isLoading, isError, error } = useContas();
  const [formOpen, setFormOpen] = useState(false);
  const [tipoNovaConta, setTipoNovaConta] = useState<TipoContaFinanceira>("receber");

  const resumo = useMemo(() => {
    const lista = contas ?? [];
    const totalReceber = lista.filter((c) => c.tipo === "receber" && !c.pago).reduce((s, c) => s + c.valor, 0);
    const totalPagar = lista.filter((c) => c.tipo === "pagar" && !c.pago).reduce((s, c) => s + c.valor, 0);
    return { totalReceber, totalPagar, saldoProjetado: totalReceber - totalPagar };
  }, [contas]);

  function abrirNovaConta(tipo: TipoContaFinanceira) {
    setTipoNovaConta(tipo);
    setFormOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Financeiro</h1>
        <Button onClick={() => abrirNovaConta("receber")}>Nova conta</Button>
      </div>

      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message={(error as Error).message} />}

      {contas && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card>
              <p className="text-xs text-slate-500">A receber</p>
              <p className="mt-1 text-xl font-bold text-green-700">{formatarMoeda(resumo.totalReceber)}</p>
            </Card>
            <Card>
              <p className="text-xs text-slate-500">A pagar</p>
              <p className="mt-1 text-xl font-bold text-red-700">{formatarMoeda(resumo.totalPagar)}</p>
            </Card>
            <Card>
              <p className="text-xs text-slate-500">Saldo projetado</p>
              <p
                className={`mt-1 text-xl font-bold ${resumo.saldoProjetado >= 0 ? "text-slate-900" : "text-red-700"}`}
              >
                {formatarMoeda(resumo.saldoProjetado)}
              </p>
            </Card>
          </div>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">A receber</h2>
              <Button variant="ghost" onClick={() => abrirNovaConta("receber")}>
                + adicionar
              </Button>
            </div>
            <ContaList contas={contas} tipo="receber" />
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">A pagar</h2>
              <Button variant="ghost" onClick={() => abrirNovaConta("pagar")}>
                + adicionar
              </Button>
            </div>
            <ContaList contas={contas} tipo="pagar" />
          </section>
        </>
      )}

      <ContaFormModal open={formOpen} tipoInicial={tipoNovaConta} onClose={() => setFormOpen(false)} />
    </div>
  );
}
