import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Material } from "@/types/database.types";

interface MaterialListProps {
  materiais: Material[];
  onEditar: (material: Material) => void;
  onMovimentar: (material: Material) => void;
  onExcluir: (material: Material) => void;
}

export function MaterialList({ materiais, onEditar, onMovimentar, onExcluir }: MaterialListProps) {
  if (materiais.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">Nenhum material cadastrado ainda.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2.5">Material</th>
            <th className="px-4 py-2.5">Saldo</th>
            <th className="px-4 py-2.5">Mínimo</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {materiais.map((m) => {
            const emAlerta = m.saldo_atual <= m.estoque_minimo;
            return (
              <tr key={m.id}>
                <td className="px-4 py-2.5 font-medium text-slate-800">{m.nome}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span>
                      {m.saldo_atual} {m.unidade}
                    </span>
                    {emAlerta && <Badge className="bg-red-100 text-red-700">estoque baixo</Badge>}
                  </div>
                </td>
                <td className="px-4 py-2.5 text-slate-500">
                  {m.estoque_minimo} {m.unidade}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => onMovimentar(m)}>
                      Movimentar
                    </Button>
                    <Button variant="ghost" onClick={() => onEditar(m)}>
                      Editar
                    </Button>
                    <Button variant="ghost" onClick={() => onExcluir(m)}>
                      Excluir
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
