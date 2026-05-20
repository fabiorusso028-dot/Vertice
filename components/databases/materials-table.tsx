import type { Material } from "@/lib/types/database";

type MaterialsTableProps = {
  materials: Material[];
};

export function MaterialsTable({ materials }: MaterialsTableProps) {
  if (materials.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Nenhum material encontrado. O CRUD completo será implementado na continuação da Fase 1.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3 font-medium">Código</th>
            <th className="px-4 py-3 font-medium">Nome</th>
            <th className="px-4 py-3 font-medium">Unidade</th>
            <th className="px-4 py-3 font-medium text-right">Preço unit.</th>
            <th className="px-4 py-3 font-medium">Transporte incl.</th>
          </tr>
        </thead>
        <tbody>
          {materials.map((material) => (
            <tr key={material.id} className="border-b last:border-0">
              <td className="px-4 py-3 font-mono text-xs">{material.code}</td>
              <td className="px-4 py-3">{material.name}</td>
              <td className="px-4 py-3">{material.unit}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {material.unit_price.toFixed(2)}
              </td>
              <td className="px-4 py-3">
                {material.transport_included ? "Sim" : "Não"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
