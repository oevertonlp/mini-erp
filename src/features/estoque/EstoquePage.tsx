import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useMateriais } from "./useMateriais";
import { useDeleteMaterial } from "./useDeleteMaterial";
import { MaterialList } from "./MaterialList";
import { MaterialFormModal } from "./MaterialFormModal";
import { StockMovementModal } from "./StockMovementModal";
import type { Material } from "@/types/database.types";

export function EstoquePage() {
  const { data: materiais, isLoading, isError, error } = useMateriais();
  const excluir = useDeleteMaterial();

  const [formOpen, setFormOpen] = useState(false);
  const [materialEditando, setMaterialEditando] = useState<Material | null>(null);
  const [materialMovimentando, setMaterialMovimentando] = useState<Material | null>(null);

  function abrirNovo() {
    setMaterialEditando(null);
    setFormOpen(true);
  }

  function abrirEdicao(material: Material) {
    setMaterialEditando(material);
    setFormOpen(true);
  }

  async function handleExcluir(material: Material) {
    if (!confirm(`Excluir o material "${material.nome}"?`)) return;
    try {
      await excluir.mutateAsync(material.id);
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Estoque</h1>
        <Button onClick={abrirNovo}>Novo material</Button>
      </div>

      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message={(error as Error).message} />}

      {materiais && (
        <MaterialList
          materiais={materiais}
          onEditar={abrirEdicao}
          onMovimentar={setMaterialMovimentando}
          onExcluir={handleExcluir}
        />
      )}

      <MaterialFormModal open={formOpen} material={materialEditando} onClose={() => setFormOpen(false)} />
      <StockMovementModal
        open={!!materialMovimentando}
        material={materialMovimentando}
        onClose={() => setMaterialMovimentando(null)}
      />
    </div>
  );
}
