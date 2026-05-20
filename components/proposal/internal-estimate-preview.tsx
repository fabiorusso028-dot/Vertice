import { CostSummaryPanel } from "@/components/estimate/cost-summary-panel";
import { mapItemRowToEstimateItem } from "@/lib/estimates/mappers";
import { calculateEstimate } from "@/lib/engines/estimate-calculator";
import type { Activity, EstimateItemRow, EstimateRow, Organization } from "@/lib/types/database";

type InternalEstimatePreviewProps = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  activities: Activity[];
  organization: Organization;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function InternalEstimatePreview({
  estimate,
  items,
  activities,
  organization,
}: InternalEstimatePreviewProps) {
  const estimateItems = items.map(mapItemRowToEstimateItem);
  const breakdown = calculateEstimate(
    estimateItems,
    Number(estimate.overhead_pct),
    Number(estimate.margin_pct),
  );

  return (
    <article className="proposal-print space-y-6 rounded-lg border bg-white p-8 text-foreground shadow-sm">
      <header className="border-b pb-4">
        <p className="text-xs text-muted-foreground">USO INTERNO — contem custos</p>
        <h1 className="text-2xl font-bold">{estimate.name}</h1>
        <p className="text-sm text-muted-foreground">
          {estimate.code}
          {estimate.client_name ? ` · ${estimate.client_name}` : ""}
        </p>
        {estimate.internal_notes ? (
          <p className="mt-2 text-sm whitespace-pre-wrap">{estimate.internal_notes}</p>
        ) : null}
      </header>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/30 text-left">
            <th className="px-2 py-2">Codigo</th>
            <th className="px-2 py-2">Descricao</th>
            <th className="px-2 py-2 text-right">Qtd</th>
            <th className="px-2 py-2 text-right">M.O.</th>
            <th className="px-2 py-2 text-right">Mat.</th>
            <th className="px-2 py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const activity = activities.find((a) => a.id === item.activity_id);
            return (
              <tr key={item.id} className="border-b">
                <td className="px-2 py-2 font-mono text-xs">{activity?.code ?? "—"}</td>
                <td className="px-2 py-2">{activity?.name ?? "Linha"}</td>
                <td className="px-2 py-2 text-right tabular-nums">{item.quantity}</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {(Number(item.labor_hours) * Number(item.labor_rate)).toFixed(2)}
                </td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {Number(item.material_cost).toFixed(2)}
                </td>
                <td className="px-2 py-2 text-right tabular-nums font-medium">
                  {formatMoney(Number(item.line_total), organization.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <CostSummaryPanel
        breakdown={breakdown}
        overheadPct={Number(estimate.overhead_pct)}
        marginPct={Number(estimate.margin_pct)}
        finalPriceOverride={
          estimate.final_price_override != null ? Number(estimate.final_price_override) : null
        }
        currency={organization.currency}
      />
    </article>
  );
}
