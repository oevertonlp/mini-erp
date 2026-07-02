import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useConcluirOrdem } from "./useConcluirOrdem";
import type { FaltaMaterial } from "@/types/database.types";

export function ConcluirOPButton({ ordemId }: { ordemId: string }) {
  const concluir = useConcluirOrdem();
  const [faltas, setFaltas] = useState<FaltaMaterial[] | null>(null);

  async function handleConcluir() {
    if (!confirm("Concluir esta ordem de produção? Essa ação não pode ser desfeita.")) return;
    const resultado = await concluir.mutateAsync(ordemId);
    if (!resultado.sucesso) {
      setFaltas(resultado.faltas);
    }
  }

  return (
    <>
      <Button variant="primary" onClick={handleConcluir} loading={concluir.isPending}>
        Concluir
      </Button>

      {concluir.isError && <ErrorBanner message={(concluir.error as Error).message} />}

      <Modal open={!!faltas} title="Estoque insuficiente" onClose={() => setFaltas(null)}>
        <p className="text-sm text-slate-600">
          Não é possível concluir esta ordem porque falta material em estoque:
        </p>
        <ul className="flex flex-col gap-2 text-sm">
          {faltas?.map((f) => (
            <li key={f.material_id} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
              <strong>{f.material_nome}</strong>: necessário {f.necessario}, disponível {f.disponivel} (faltam{" "}
              {f.faltante})
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={() => setFaltas(null)} className="mt-2 w-full">
          Fechar
        </Button>
      </Modal>
    </>
  );
}
