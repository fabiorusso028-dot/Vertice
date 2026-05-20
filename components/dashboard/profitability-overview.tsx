import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MarginThreshold } from "@/lib/engines/profitability-engine";
import type { OrgProfitabilityOverview } from "@/lib/modules/estimates/profitability-overview";

const thresholdDot: Record<MarginThreshold, string> = {
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
};

function formatPct(value: number) {
  return `${value.toFixed(1)}%`;
}

type ProfitabilityOverviewProps = {
  overview: OrgProfitabilityOverview;
};

export function ProfitabilityOverview({ overview }: ProfitabilityOverviewProps) {
  const { averageNetMarginPct, withLinesCount, recent } = overview;

  if (withLinesCount === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Adicione linhas aos orcamentos para ver margens.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-2xl font-bold tabular-nums">{formatPct(averageNetMarginPct)}</p>
        <p className="text-xs text-muted-foreground">
          Margem liquida media ({withLinesCount} orcamento{withLinesCount === 1 ? "" : "s"})
        </p>
      </div>
      <ul className="space-y-2">
        {recent
          .filter((row) => row.hasLines)
          .slice(0, 5)
          .map((row) => (
            <li key={row.id}>
              <Link
                href={`/estimates/${row.id}`}
                className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn("h-2 w-2 shrink-0 rounded-full", thresholdDot[row.threshold])}
                    aria-hidden
                  />
                  <span className="truncate font-medium">{row.code}</span>
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {formatPct(row.netMarginPct)}
                </span>
              </Link>
            </li>
          ))}
      </ul>
      <Link
        href="/estimates"
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        Ver todos os orcamentos
        <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}
