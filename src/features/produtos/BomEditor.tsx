import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import type { Material } from "@/types/database.types";
import type { BomItemInput } from "./useSaveProduto";

interface BomEditorProps {
  itens: BomItemInput[];
  materiais: Material[];
  onChange: (itens: BomItemInput[]) => void;
}

export function BomEditor({ itens, materiais, onChange }: BomEditorProps) {
  function adicionarLinha() {
    const materialDisponivel = materiais.find((m) => !itens.some((i) => i.material_id === m.id));
    onChange([...itens, { material_id: materialDisponivel?.id ?? "", quantidade_por_unidade: 1 }]);
  }

  function atualizarLinha(index: number, patch: Partial<BomItemInput>) {
    onChange(itens.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removerLinha(index: number) {
    onChange(itens.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Ficha técnica (materiais)</h3>
        <Button type="button" variant="secondary" onClick={adicionarLinha} disabled={materiais.length === 0}>
          + Adicionar material
        </Button>
      </div>

      {materiais.length === 0 && (
        <p className="text-sm text-slate-500">Cadastre materiais em Estoque antes de montar a ficha técnica.</p>
      )}

      {itens.length === 0 && materiais.length > 0 && (
        <p className="text-sm text-slate-500">Nenhum material adicionado ainda.</p>
      )}

      {itens.map((item, index) => (
        <div key={index} className="flex items-end gap-2">
          <Select
            label="Material"
            className="flex-1"
            value={item.material_id}
            onChange={(e) => atualizarLinha(index, { material_id: e.target.value })}
          >
            <option value="" disabled>
              Selecione...
            </option>
            {materiais.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
          <Input
            label="Qtd. por unidade"
            type="number"
            step="any"
            min={0.0001}
            className="w-32"
            value={item.quantidade_por_unidade}
            onChange={(e) => atualizarLinha(index, { quantidade_por_unidade: Number(e.target.value) })}
          />
          <Button type="button" variant="ghost" onClick={() => removerLinha(index)}>
            Remover
          </Button>
        </div>
      ))}
    </div>
  );
}
