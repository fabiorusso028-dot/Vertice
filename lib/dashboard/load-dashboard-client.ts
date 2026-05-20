import { pipelineStatuses, statusLabels, type EstimateStatus } from "@/lib/constants/estimate-status";
import { computeEstimateProfitability } from "@/lib/estimates/compute-estimate-profitability";
import type { EstimatePipelineStats } from "@/lib/modules/estimates/pipeline-stats";
import type { OrgProfitabilityOverview } from "@/lib/modules/estimates/profitability-overview";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";

type EstimateWithItems = EstimateRow & { estimate_items: EstimateItemRow[] };

export type DashboardBundle = {
  activityCount: number;
  materialCount: number;
  estimateCount: number;
  templateCount: number;
  currency: string;
  pipeline: EstimatePipelineStats | null;
  profitability: OrgProfitabilityOverview | null;
};

function sumEstimateValue(estimate: EstimateRow, items: EstimateItemRow[]): number {
  if (items.length === 0) return 0;
  return computeEstimateProfitability(estimate, items).finalPrice;
}

function buildPipeline(rows: EstimateWithItems[]): EstimatePipelineStats {
  const counts: Record<EstimateStatus, number> = {
    draft: 0,
    review: 0,
    approved: 0,
    archived: 0,
  };

  let pipelineValue = 0;
  let approvedValue = 0;

  for (const row of rows) {
    const status = row.status as EstimateStatus;
    if (status in counts) counts[status] += 1;

    const items = row.estimate_items ?? [];
    const value = sumEstimateValue(row, items);

    if (status === "draft" || status === "review") pipelineValue += value;
    if (status === "approved") approvedValue += value;
  }

  return {
    total: rows.length,
    byStatus: pipelineStatuses.map((status) => ({
      status,
      label: statusLabels[status],
      count: counts[status],
    })),
    pipelineValue,
    approvedValue,
  };
}

function buildProfitability(rows: EstimateWithItems[]): OrgProfitabilityOverview {
  const summaries = rows.slice(0, 8).map((row) => {
    const items = row.estimate_items ?? [];
    const { metrics, threshold, finalPrice, hasLines } = computeEstimateProfitability(row, items);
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

export async function loadDashboardBundle(
  orgId: string,
): Promise<{ data: DashboardBundle | null; error: string | null }> {
  const supabase = createClient();

  const [activitiesRes, materialsRes, estimatesRes, templatesRes, orgRes] = await Promise.all([
    supabase.from("activities").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("materials").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase
      .from("estimates")
      .select("*, estimate_items(*)")
      .eq("org_id", orgId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("templates")
      .select("id", { count: "exact", head: true })
      .eq("org_id", orgId)
      .eq("is_archived", false),
    supabase.from("organizations").select("currency").eq("id", orgId).single(),
  ]);

  const firstError =
    activitiesRes.error ??
    materialsRes.error ??
    estimatesRes.error ??
    templatesRes.error ??
    orgRes.error;

  if (firstError) {
    return { data: null, error: formatLoadErrorMessage(firstError.message) };
  }

  const estimateRows = (estimatesRes.data ?? []) as EstimateWithItems[];

  return {
    data: {
      activityCount: activitiesRes.count ?? 0,
      materialCount: materialsRes.count ?? 0,
      estimateCount: estimateRows.length,
      templateCount: templatesRes.count ?? 0,
      currency: orgRes.data?.currency ?? "EUR",
      pipeline: estimateRows.length > 0 ? buildPipeline(estimateRows) : buildPipeline([]),
      profitability: estimateRows.length > 0 ? buildProfitability(estimateRows) : null,
    },
    error: null,
  };
}
