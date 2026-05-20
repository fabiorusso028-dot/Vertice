import { cn } from "@/lib/utils";
import type { MarginThreshold } from "@/lib/engines/profitability-engine";
import type { ProfitabilityMetrics } from "@/lib/types/estimate";

type ProfitabilityPanelProps = {
  metrics: ProfitabilityMetrics;
  threshold: MarginThreshold;
  finalPrice: number;
  currency?: string;
  compact?: boolean;
};

const thresholdStyles: Record<MarginThreshold, string> = {
  green: "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200",
  red: "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-300",
};

const thresholdLabels: Record<MarginThreshold, string> = {
  green: "Margem saudavel",
  amber: "Margem moderada",
  red: "Margem baixa",
};

function formatPct(value: number) {
  return `${value.toFixed(1)}%`;
}

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function ProfitabilityPanel({
  metrics,
  threshold,
  finalPrice,
  currency = "EUR",
  compact = false,
}: ProfitabilityPanelProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        thresholdStyles[threshold],
        compact && "p-3",
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Rentabilidade</h3>
        <span className="text-xs font-medium">{thresholdLabels[threshold]}</span>
      </div>
      <dl className={cn("grid gap-2 text-sm", compact ? "grid-cols-2" : "space-y-2")}>
        <div>
          <dt className="text-xs opacity-80">Margem liquida</dt>
          <dd className="text-lg font-bold tabular-nums">{formatPct(metrics.netMarginPct)}</dd>
        </div>
        <div>
          <dt className="text-xs opacity-80">Markup</dt>
          <dd className="font-semibold tabular-nums">{formatPct(metrics.markupPct)}</dd>
        </div>
        {!compact ? (
          <>
            <div>
              <dt className="text-xs opacity-80">Margem bruta</dt>
              <dd className="tabular-nums">{formatPct(metrics.grossMarginPct)}</dd>
            </div>
            <div>
              <dt className="text-xs opacity-80">Preco final</dt>
              <dd className="tabular-nums">{formatMoney(finalPrice, currency)}</dd>
            </div>
          </>
        ) : null}
      </dl>
    </div>
  );
}
