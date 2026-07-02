import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useSaveConta } from "./useSaveConta";
import type { TipoContaFinanceira } from "@/types/database.types";

interface ContaFormModalProps {
  open: boolean;
  tipoInicial: TipoContaFinanceira;
  onClose: () => void;
}

export function ContaFormModal({ open, tipoInicial, onClose }: ContaFormModalProps) {
  const [tipo, setTipo] = useState<TipoContaFinanceira>(tipoInicial);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const salvar = useSaveConta();

  useEffect(() => {
    if (open) {
      setTipo(tipoInicial);
      setDescricao("");
      setValor("");
      setDataVencimento("");
      salvar.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tipoInicial]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await salvar.mutateAsync({
      tipo,
      descricao,
      valor: Number(valor),
      data_vencimento: dataVencimento,
    });
    onClose();
  }

  return (
    <Modal open={open} title="Nova conta" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {salvar.isError && <ErrorBanner message={(salvar.error as Error).message} />}
        <Select label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoContaFinanceira)}>
          <option value="pagar">A pagar</option>
          <option value="receber">A receber</option>
        </Select>
        <Input
          label="Descrição"
          required
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Ex: Fornecedor X, Cliente Y..."
        />
        <Input
          label="Valor (R$)"
          type="number"
          step="0.01"
          min={0.01}
          required
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <Input
          label="Data de vencimento"
          type="date"
          required
          value={dataVencimento}
          onChange={(e) => setDataVencimento(e.target.value)}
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
