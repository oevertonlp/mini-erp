import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { formatarMoeda } from "@/types/domain";
import { useDashboardData } from "./useDashboardData";
import { SummaryCard } from "./SummaryCard";
import { LowStockList } from "./LowStockList";
import { LateOrdersList } from "./LateOrdersList";

export function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboardData();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold text-slate-900">Dashboard</h1>

      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message={(error as Error).message} />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard
              label="Materiais em alerta"
              value={String(data.materiaisEmAlerta.length)}
              tone={data.materiaisEmAlerta.length > 0 ? "danger" : "default"}
            />
            <SummaryCard label="OPs em aberto" value={String(data.ordensAbertasCount)} />
            <SummaryCard
              label="OPs atrasadas"
              value={String(data.ordensAtrasadas.length)}
              tone={data.ordensAtrasadas.length > 0 ? "danger" : "default"}
            />
            <SummaryCard
              label="Saldo projetado"
              value={formatarMoeda(data.saldoProjetado)}
              tone={data.saldoProjetado >= 0 ? "success" : "danger"}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <LowStockList materiais={data.materiaisEmAlerta} />
            <LateOrdersList ordens={data.ordensAtrasadas} />
          </div>
        </>
      )}
    </div>
  );
}
