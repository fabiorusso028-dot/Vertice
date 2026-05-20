import type { Activity } from "@/lib/types/database";

type ActivitiesTableProps = {
  activities: Activity[];
};

export function ActivitiesTable({ activities }: ActivitiesTableProps) {
  if (activities.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Nenhuma atividade encontrada. O CRUD completo será implementado na continuação da Fase 1.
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
            <th className="px-4 py-3 font-medium">Categoria</th>
            <th className="px-4 py-3 font-medium text-right">Mão de obra (h)</th>
            <th className="px-4 py-3 font-medium text-right">Taxa/h</th>
          </tr>
        </thead>
        <tbody>
          {activities.map((activity) => (
            <tr key={activity.id} className="border-b last:border-0">
              <td className="px-4 py-3 font-mono text-xs">{activity.code}</td>
              <td className="px-4 py-3">{activity.name}</td>
              <td className="px-4 py-3">{activity.unit}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {activity.category ?? "—"}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {activity.default_labor_hours}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {activity.default_labor_rate.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
