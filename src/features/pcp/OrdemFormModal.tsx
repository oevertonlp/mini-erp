import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useProdutos } from "@/features/produtos/useProdutos";
import { useFichaTecnica } from "@/features/produtos/useFichaTecnica";
import { useCriarOrdem } from "./useCriarOrdem";

interface OrdemFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function OrdemFormModal({ open, onClose }: OrdemFormModalProps) {
  const { data: produtos } = useProdutos();
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [dataPrevista, setDataPrevista] = useState("");
  const criar = useCriarOrdem();

  const { data: fichaTecnica, isLoading: carregandoFicha } = useFichaTecnica(produtoId || undefined);
  const produtoSemFicha = !!produtoId && !carregandoFicha && (fichaTecnica?.length ?? 0) === 0;

  useEffect(() => {
    if (open) {
      setProdutoId("");
      setQuantidade("1");
      setDataPrevista("");
      criar.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (produtoSemFicha) return;
    await criar.mutateAsync({
      produto_id: produtoId,
      quantidade: Number(quantidade),
      data_prevista: dataPrevista,
    });
    onClose();
  }

  return (
    <Modal open={open} title="Nova ordem de produção" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {criar.isError && <ErrorBanner message={(criar.error as Error).message} />}

        <Select label="Produto" required value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
          <option value="" disabled>
            Selecione...
          </option>
          {produtos?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </Select>

        {produtoSemFicha && (
          <ErrorBanner message="Este produto ainda não tem ficha técnica cadastrada. Cadastre em Produtos antes de criar a ordem." />
        )}

        <Input
          label="Quantidade"
          type="number"
          step="any"
          min={0.0001}
          required
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
        />
        <Input
          label="Data prevista"
          type="date"
          required
          value={dataPrevista}
          onChange={(e) => setDataPrevista(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={criar.isPending} disabled={produtoSemFicha}>
            Criar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
