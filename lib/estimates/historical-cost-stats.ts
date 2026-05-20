export type HistoricalEstimateSnapshot = {
  estimateId: string;
  lineCount: number;
  directCost: number;
  finalPrice: number;
};

export type HistoricalCostStats = {
  sampleSize: number;
  comparableSize: number;
  medianFinalPrice: number;
  p25FinalPrice: number;
  p75FinalPrice: number;
  medianDirectCost: number;
  currentFinalPrice: number;
  currentDirectCost: number;
  currentLineCount: number;
  deltaVsMedianPct: number;
  confidence: "low" | "medium" | "high";
};

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower] ?? 0;
  const weight = index - lower;
  return (sorted[lower] ?? 0) * (1 - weight) + (sorted[upper] ?? 0) * weight;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return percentile(sorted, 0.5);
}

export function buildHistoricalCostStats(
  history: HistoricalEstimateSnapshot[],
  current: HistoricalEstimateSnapshot,
): HistoricalCostStats | null {
  if (history.length === 0) {
    return null;
  }

  const lineTolerance = 2;
  const comparable = history.filter(
    (row) => Math.abs(row.lineCount - current.lineCount) <= lineTolerance,
  );
  const pool = comparable.length >= 2 ? comparable : history;

  const finalPrices = pool.map((row) => row.finalPrice).filter((v) => v > 0);
  const directCosts = pool.map((row) => row.directCost).filter((v) => v >= 0);

  if (finalPrices.length === 0) {
    return null;
  }

  const sortedFinal = [...finalPrices].sort((a, b) => a - b);
  const medianFinal = median(finalPrices);
  const deltaVsMedianPct =
    medianFinal > 0 ? ((current.finalPrice - medianFinal) / medianFinal) * 100 : 0;

  let confidence: HistoricalCostStats["confidence"] = "low";
  if (pool.length >= 8) {
    confidence = "high";
  } else if (pool.length >= 3) {
    confidence = "medium";
  }

  return {
    sampleSize: history.length,
    comparableSize: pool.length,
    medianFinalPrice: medianFinal,
    p25FinalPrice: percentile(sortedFinal, 0.25),
    p75FinalPrice: percentile(sortedFinal, 0.75),
    medianDirectCost: median(directCosts),
    currentFinalPrice: current.finalPrice,
    currentDirectCost: current.directCost,
    currentLineCount: current.lineCount,
    deltaVsMedianPct,
    confidence,
  };
}
