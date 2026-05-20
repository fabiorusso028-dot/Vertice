"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Sparkles, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { computeEstimateProfitability } from "@/lib/estimates/compute-estimate-profitability";
import {
  buildHistoricalCostStats,
  type HistoricalEstimateSnapshot,
} from "@/lib/estimates/historical-cost-stats";
import { createClient } from "@/lib/supabase/client";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";

type CostPredictionPanelProps = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  currency?: string;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

const confidenceLabels = {
  low: "Baixa (poucos dados)",
  medium: "Media",
  high: "Alta",
} as const;

export function CostPredictionPanel({
  estimate,
  items,
  currency = "EUR",
}: CostPredictionPanelProps) {
  const [loading, setLoading] = useState(true);
  const [insight, setInsight] = useState<string | null>(null);
  const [insightPending, setInsightPending] = useState(false);
  const [usedAi, setUsedAi] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoricalEstimateSnapshot[]>([]);

  const current = useMemo(() => {
    const profit = computeEstimateProfitability(estimate, items);
    return {
      estimateId: estimate.id,
      lineCount: items.length,
      directCost: profit.breakdown.directCost + profit.breakdown.overheadCost,
      finalPrice: profit.finalPrice,
    };
  }, [estimate, items]);

  const stats = useMemo(
    () =>
      buildHistoricalCostStats(
        history.filter((row) => row.estimateId !== estimate.id),
        current,
      ),
    [history, current, estimate.id],
  );

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: estimates, error: estError } = await supabase
      .from("estimates")
      .select("id, overhead_pct, margin_pct, final_price_override")
      .eq("org_id", estimate.org_id)
      .neq("id", estimate.id)
      .order("updated_at", { ascending: false })
      .limit(40);

    if (estError) {
      setLoading(false);
      setError(estError.message);
      return;
    }

    const ids = (estimates ?? []).map((row) => row.id);
    if (ids.length === 0) {
      setHistory([]);
      setLoading(false);
      return;
    }

    const { data: itemRows, error: itemsError } = await supabase
      .from("estimate_items")
      .select("*")
      .in("estimate_id", ids);

    setLoading(false);

    if (itemsError) {
      setError(itemsError.message);
      return;
    }

    const itemsByEstimate = new Map<string, EstimateItemRow[]>();
    for (const row of itemRows ?? []) {
      const list = itemsByEstimate.get(row.estimate_id) ?? [];
      list.push(row);
      itemsByEstimate.set(row.estimate_id, list);
    }

    const snapshots: HistoricalEstimateSnapshot[] = [];

    for (const est of estimates ?? []) {
      const estItems = itemsByEstimate.get(est.id) ?? [];
      if (estItems.length === 0) continue;

      const profit = computeEstimateProfitability(est, estItems);
      snapshots.push({
        estimateId: est.id,
        lineCount: estItems.length,
        directCost: profit.breakdown.directCost + profit.breakdown.overheadCost,
        finalPrice: profit.finalPrice,
      });
    }

    setHistory(snapshots);
  }, [estimate.org_id, estimate.id]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function handleInsight() {
    if (!stats) return;
    setInsightPending(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/cost-prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stats,
          estimateName: estimate.name,
          currency,
        }),
      });

      const json = (await response.json()) as {
        text?: string;
        usedAi?: boolean;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(json.error ?? "Erro ao gerar analise.");
      }

      setInsight(json.text ?? null);
      setUsedAi(Boolean(json.usedAi));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar analise.");
    } finally {
      setInsightPending(false);
    }
  }

  if (items.length === 0) {
    return null;
  }

  if (loading) {
    return (
      <p className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
        A analisar historico de orcamentos...
      </p>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Previsao por historico</p>
        <p className="mt-1">
          Crie mais orcamentos com linhas na mesma empresa para obter uma faixa de referencia.
        </p>
      </div>
    );
  }

  const deltaLabel =
    stats.deltaVsMedianPct > 2
      ? `+${stats.deltaVsMedianPct.toFixed(1)}% vs mediana`
      : stats.deltaVsMedianPct < -2
        ? `${stats.deltaVsMedianPct.toFixed(1)}% vs mediana`
        : "Proximo da mediana";

  return (
    <div className="rounded-lg border bg-card p-4 text-sm">
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-primary" />
        <h3 className="font-semibold">Previsao (historico)</h3>
      </div>

      <p className="text-xs text-muted-foreground">
        {stats.sampleSize} orcamento(s) na organizacao · {stats.comparableSize} com tamanho
        semelhante ({stats.currentLineCount} linhas) · Confianca{" "}
        {confidenceLabels[stats.confidence]}
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-muted-foreground">Preco atual</dt>
          <dd className="font-semibold tabular-nums">{formatMoney(stats.currentFinalPrice, currency)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Mediana historica</dt>
          <dd className="font-semibold tabular-nums">
            {formatMoney(stats.medianFinalPrice, currency)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Faixa tipica (P25 – P75)</dt>
          <dd className="tabular-nums">
            {formatMoney(stats.p25FinalPrice, currency)} –{" "}
            {formatMoney(stats.p75FinalPrice, currency)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Posicao</dt>
          <dd className="font-medium">{deltaLabel}</dd>
        </div>
      </dl>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 w-full"
        disabled={insightPending}
        onClick={() => void handleInsight()}
      >
        <Sparkles className="mr-1 h-3.5 w-3.5" />
        {insightPending ? "A analisar..." : "Analise assistida"}
      </Button>

      {insight ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {insight}
          {!usedAi ? (
            <span className="block mt-1 text-[10px]">
              (regra local — defina OPENAI_API_KEY para IA generativa)
            </span>
          ) : null}
        </p>
      ) : null}

      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
