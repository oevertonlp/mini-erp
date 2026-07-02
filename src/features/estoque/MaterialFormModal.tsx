import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useSaveMaterial } from "./useSaveMaterial";
import type { Material } from "@/types/database.types";

interface MaterialFormModalProps {
  open: boolean;
  material: Material | null;
  onClose: () => void;
}

export function MaterialFormModal({ open, material, onClose }: MaterialFormModalProps) {
  const [nome, setNome] = useState("");
  const [unidade, setUnidade] = useState("un");
  const [estoqueMinimo, setEstoqueMinimo] = useState("0");
  const salvar = useSaveMaterial();

  useEffect(() => {
    if (open) {
      setNome(material?.nome ?? "");
      setUnidade(material?.unidade ?? "un");
      setEstoqueMinimo(String(material?.estoque_minimo ?? 0));
      salvar.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, material]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await salvar.mutateAsync({
      id: material?.id,
      nome,
      unidade,
      estoque_minimo: Number(estoqueMinimo),
    });
    onClose();
  }

  return (
    <Modal open={open} title={material ? "Editar material" : "Novo material"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {salvar.isError && <ErrorBanner message={(salvar.error as Error).message} />}
        <Input label="Nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
        <Input
          label="Unidade (kg, un, l, m...)"
          required
          value={unidade}
          onChange={(e) => setUnidade(e.target.value)}
        />
        <Input
          label="Estoque mínimo"
          type="number"
          step="any"
          min={0}
          required
          value={estoqueMinimo}
          onChange={(e) => setEstoqueMinimo(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={salvar.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
