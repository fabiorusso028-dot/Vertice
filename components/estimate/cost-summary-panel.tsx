import type { CostBreakdown } from "@/lib/types/estimate";

type CostSummaryPanelProps = {
  breakdown: CostBreakdown;
  overheadPct: number;
  marginPct: number;
  finalPriceOverride: number | null;
  currency?: string;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function CostSummaryPanel({
  breakdown,
  overheadPct,
  marginPct,
  finalPriceOverride,
  currency = "EUR",
}: CostSummaryPanelProps) {
  const finalPrice = finalPriceOverride ?? breakdown.finalPrice;

  return (
    <div className="rounded-lg border bg-card p-4">
      <h3 className="mb-3 text-sm font-semibold">Resumo de custos</h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Mao de obra</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.laborCost, currency)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Materiais</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.materialCost, currency)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Equipamento</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.equipmentCost, currency)}</dd>
        </div>
        <div>
          <dt>Custo direto</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.directCost, currency)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Overhead ({overheadPct}%)</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.overheadCost, currency)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Margem ({marginPct}%)</dt>
          <dd className="tabular-nums">{formatMoney(breakdown.margin, currency)}</dd>
        </div>
        <div>
          <dt>Preco final</dt>
          <dd className="tabular-nums text-primary">{formatMoney(finalPrice, currency)}</dd>
        </div>
      </dl>
      {finalPriceOverride != null ? (
        <p className="mt-2 text-xs text-muted-foreground">Valor final com override manual.</p>
      ) : null}
    </div>
  );
}
