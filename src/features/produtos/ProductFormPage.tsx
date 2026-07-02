import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ErrorBanner";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useMateriais } from "@/features/estoque/useMateriais";
import { useProduto } from "./useProdutos";
import { useFichaTecnica } from "./useFichaTecnica";
import { useSaveProduto, type BomItemInput } from "./useSaveProduto";
import { BomEditor } from "./BomEditor";

export function ProductFormPage() {
  const params = useParams<{ produtoId: string }>();
  const produtoId = params.produtoId && params.produtoId !== "novo" ? params.produtoId : undefined;
  const navigate = useNavigate();

  const { data: produto, isLoading: carregandoProduto } = useProduto(produtoId);
  const { data: fichaTecnica, isLoading: carregandoFicha } = useFichaTecnica(produtoId);
  const { data: materiais } = useMateriais();
  const salvar = useSaveProduto();

  const [nome, setNome] = useState("");
  const [itens, setItens] = useState<BomItemInput[]>([]);

  useEffect(() => {
    if (produto) setNome(produto.nome);
  }, [produto]);

  useEffect(() => {
    if (fichaTecnica) {
      setItens(
        fichaTecnica.map((f) => ({
          id: f.id,
          material_id: f.material_id,
          quantidade_por_unidade: f.quantidade_por_unidade,
        }))
      );
    }
  }, [fichaTecnica]);

  if (produtoId && (carregandoProduto || carregandoFicha)) {
    return <LoadingSpinner />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const itensValidos = itens.filter((i) => i.material_id);
    await salvar.mutateAsync({ produtoId, nome, itens: itensValidos });
    navigate("/produtos");
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold text-slate-900">{produtoId ? "Editar produto" : "Novo produto"}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-4">
        {salvar.isError && <ErrorBanner message={(salvar.error as Error).message} />}

        <Input label="Nome do produto" required value={nome} onChange={(e) => setNome(e.target.value)} />

        <BomEditor itens={itens} materiais={materiais ?? []} onChange={setItens} />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate("/produtos")}>
            Cancelar
          </Button>
          <Button type="submit" loading={salvar.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </div>
  );
}
