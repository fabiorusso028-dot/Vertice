import { chatCompletion, isOpenAiConfigured } from "@/lib/ai/openai";
import type { HistoricalCostStats } from "@/lib/estimates/historical-cost-stats";

export async function generateCostInsight(
  stats: HistoricalCostStats,
  estimateName: string,
  currency: string,
): Promise<{ text: string; usedAi: boolean }> {
  const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  });

  const summary = [
    `Orcamento: ${estimateName}`,
    `Amostra historica: ${stats.sampleSize} orcamentos (${stats.comparableSize} comparaveis por nº de linhas)`,
    `Preco atual: ${formatter.format(stats.currentFinalPrice)}`,
    `Mediana historica: ${formatter.format(stats.medianFinalPrice)} (P25 ${formatter.format(stats.p25FinalPrice)}, P75 ${formatter.format(stats.p75FinalPrice)})`,
    `Desvio vs mediana: ${stats.deltaVsMedianPct.toFixed(1)}%`,
    `Confianca estatistica: ${stats.confidence}`,
  ].join("\n");

  if (!isOpenAiConfigured()) {
    return {
      usedAi: false,
      text: buildRuleBasedInsight(stats, formatter),
    };
  }

  const system = [
    "Es um consultor de orcamentacao em construcao em Portugal.",
    "Responda em portugues de Portugal, 3-4 frases curtas.",
    "Compare o orcamento atual com o historico da empresa.",
    "Seja prudente: nao invente numeros alem dos fornecidos.",
    "Sugira uma acao concreta (rever margem, linhas, ou preco).",
  ].join(" ");

  const text = await chatCompletion(system, summary);
  return { text, usedAi: true };
}

function buildRuleBasedInsight(
  stats: HistoricalCostStats,
  formatter: Intl.NumberFormat,
): string {
  const absDelta = Math.abs(stats.deltaVsMedianPct);
  const direction =
    stats.deltaVsMedianPct > 2
      ? "acima"
      : stats.deltaVsMedianPct < -2
        ? "abaixo"
        : "alinhado com";

  let line = `O preco atual (${formatter.format(stats.currentFinalPrice)}) esta ${direction} da mediana historica (${formatter.format(stats.medianFinalPrice)}), com base em ${stats.comparableSize} orcamento(s) semelhante(s).`;

  if (absDelta > 15) {
    line += " O desvio e significativo — vale a pena rever margem, quantidades ou atividades.";
  } else if (stats.confidence === "low") {
    line += " Ha poucos orcamentos comparaveis; trate a referencia como indicativa.";
  } else {
    line += " O valor parece coerente com o historico recente da organizacao.";
  }

  return line;
}
