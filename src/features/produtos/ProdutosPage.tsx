import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useProdutos } from "./useProdutos";
import { ProductList } from "./ProductList";

export function ProdutosPage() {
  const { data: produtos, isLoading, isError, error } = useProdutos();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Produtos</h1>
        <Link to="/produtos/novo">
          <Button>Novo produto</Button>
        </Link>
      </div>

      {isLoading && <LoadingSpinner />}
      {isError && <ErrorBanner message={(error as Error).message} />}
      {produtos && <ProductList produtos={produtos} />}
    </div>
  );
}
