import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useRegistrarMovimento } from "./useRegistrarMovimento";
import type { Material } from "@/types/database.types";

interface StockMovementModalProps {
  open: boolean;
  material: Material | null;
  onClose: () => void;
}

export function StockMovementModal({ open, material, onClose }: StockMovementModalProps) {
  const [tipo, setTipo] = useState<"entrada" | "saida">("entrada");
  const [origem, setOrigem] = useState<"manual" | "ajuste">("manual");
  const [quantidade, setQuantidade] = useState("");
  const registrar = useRegistrarMovimento();

  useEffect(() => {
    if (open) {
      setTipo("entrada");
      setOrigem("manual");
      setQuantidade("");
      registrar.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, material]);

  if (!material) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!material) return;
    await registrar.mutateAsync({
      material_id: material.id,
      tipo,
      quantidade: Number(quantidade),
      origem,
    });
    onClose();
  }

  return (
    <Modal open={open} title={`Movimentar: ${material.nome}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {registrar.isError && <ErrorBanner message={(registrar.error as Error).message} />}
        <p className="text-sm text-slate-500">
          Saldo atual: {material.saldo_atual} {material.unidade}
        </p>
        <Select label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value as "entrada" | "saida")}>
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
        </Select>
        <Select label="Origem" value={origem} onChange={(e) => setOrigem(e.target.value as "manual" | "ajuste")}>
          <option value="manual">Manual</option>
          <option value="ajuste">Ajuste</option>
        </Select>
        <Input
          label={`Quantidade (${material.unidade})`}
          type="number"
          step="any"
          min={0}
          required
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={registrar.isPending}>
            Confirmar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
