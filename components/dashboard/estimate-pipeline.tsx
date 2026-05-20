import Link from "next/link";

import { statusLabels, type EstimateStatus } from "@/lib/constants/estimate-status";
import type { EstimatePipelineStats } from "@/lib/modules/estimates/pipeline-stats";
import { cn } from "@/lib/utils";

const statusColors: Record<EstimateStatus, string> = {
  draft: "bg-slate-500",
  review: "bg-amber-500",
  approved: "bg-emerald-500",
  archived: "bg-muted-foreground",
};

function formatMoney(value: number, currency = "EUR") {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

type EstimatePipelineProps = {
  stats: EstimatePipelineStats;
  currency?: string;
};

export function EstimatePipeline({ stats, currency = "EUR" }: EstimatePipelineProps) {
  const maxCount = Math.max(1, ...stats.byStatus.map((s) => s.count));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-xs font-medium text-muted-foreground">Valor em pipeline</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {formatMoney(stats.pipelineValue, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Rascunho + revisao</p>
        </div>
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-xs font-medium text-muted-foreground">Aprovados</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {formatMoney(stats.approvedValue, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{stats.byStatus.find((s) => s.status === "approved")?.count ?? 0} orcamento(s)</p>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium">Pipeline por estado</p>
          <Link href="/estimates" className="text-xs text-primary hover:underline">
            Ver lista
          </Link>
        </div>
        <ul className="space-y-3">
          {stats.byStatus.map(({ status, count }) => (
            <li key={status}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{statusLabels[status]}</span>
                <span className="tabular-nums text-muted-foreground">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all", statusColors[status])}
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
