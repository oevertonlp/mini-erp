import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useOrdens } from "./useOrdens";
import { OrdemList } from "./OrdemList";
import { OrdemFormModal } from "./OrdemFormModal";

export function PCPPage() {
  const { data: ordens, isLoading, isError, error } = useOrdens();
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">PCP - Ordens de produção</h1>
        <Button onClick={() => setFormOpen(true)}>Nova ordem</Button>
      </div>

      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message={(error as Error).message} />}
      {ordens && <OrdemList ordens={ordens} />}

      <OrdemFormModal open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}
