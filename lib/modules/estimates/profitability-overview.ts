import { computeEstimateProfitability } from "@/lib/estimates/compute-estimate-profitability";
import type { MarginThreshold } from "@/lib/engines/profitability-engine";
import { createClient } from "@/lib/supabase/server";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";

export type EstimateProfitabilitySummary = {
  id: string;
  code: string;
  name: string;
  status: string;
  finalPrice: number;
  netMarginPct: number;
  threshold: MarginThreshold;
  hasLines: boolean;
};

export type OrgProfitabilityOverview = {
  averageNetMarginPct: number;
  estimateCount: number;
  withLinesCount: number;
  recent: EstimateProfitabilitySummary[];
};

type EstimateWithNestedItems = EstimateRow & {
  estimate_items: EstimateItemRow[];
};

export async function getOrgProfitabilityOverview(
  orgId: string,
  limit = 8,
): Promise<OrgProfitabilityOverview> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("estimates")
    .select("*, estimate_items(*)")
    .eq("org_id", orgId)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  const rows = (data ?? []) as EstimateWithNestedItems[];
  const summaries: EstimateProfitabilitySummary[] = rows.map((row) => {
    const items = row.estimate_items ?? [];
    const { metrics, threshold, finalPrice, hasLines } = computeEstimateProfitability(
      row,
      items,
    );

    return {
      id: row.id,
      code: row.code,
      name: row.name,
      status: row.status,
      finalPrice,
      netMarginPct: metrics.netMarginPct,
      threshold,
      hasLines,
    };
  });

  const withLines = summaries.filter((s) => s.hasLines);
  const averageNetMarginPct =
    withLines.length > 0
      ? withLines.reduce((sum, s) => sum + s.netMarginPct, 0) / withLines.length
      : 0;

  return {
    averageNetMarginPct,
    estimateCount: summaries.length,
    withLinesCount: withLines.length,
    recent: summaries,
  };
}
