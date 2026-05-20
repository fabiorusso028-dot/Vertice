import { chatCompletion, isOpenAiConfigured } from "@/lib/ai/openai";
import type { Activity, EstimateItemRow, EstimateRow } from "@/lib/types/database";

export type ProposalAiField = "scope" | "exclusions";

function uniqueActivityNames(items: EstimateItemRow[], activities: Activity[]): string[] {
  const names = new Set<string>();
  for (const item of items) {
    const activity = activities.find((a) => a.id === item.activity_id);
    if (activity?.name) names.add(activity.name);
  }
  return Array.from(names);
}

function templateScope(estimate: EstimateRow, activityNames: string[]): string {
  const clientPart = estimate.client_name ? ` para ${estimate.client_name}` : "";
  const list =
    activityNames.length > 0
      ? activityNames.map((n) => `• ${n}`).join("\n")
      : "• Trabalhos conforme quantidades do orcamento";

  return `Apresentamos proposta para a execucao de ${estimate.name}${clientPart}.

O ambito dos trabalhos compreende, entre outros:

${list}

Os valores apresentados respeitam as quantidades indicadas e as condicoes comerciais habituais da nossa empresa.`;
}

function templateExclusions(): string {
  return [
    "Nao inclui licencas, taxas ou emolumentos de entidades oficiais",
    "Nao inclui trabalhos de especialidades nao mencionados na proposta",
    "Nao inclui alteracoes ao projeto apos adjudicacao sem acordo escrito",
    "Nao inclui fornecimentos por conta do cliente salvo indicacao em contrario",
    "Nao inclui deslocacoes fora da area acordada sem retificacao de preco",
  ].join("\n");
}

function buildPrompt(
  field: ProposalAiField,
  estimate: EstimateRow,
  items: EstimateItemRow[],
  activities: Activity[],
  organizationName: string,
): { system: string; user: string } {
  const activityNames = uniqueActivityNames(items, activities);
  const linesSummary = items
    .map((item) => {
      const activity = activities.find((a) => a.id === item.activity_id);
      return `- ${activity?.name ?? "Item"}: ${item.quantity} ${item.unit}`;
    })
    .join("\n");

  const system =
    field === "scope"
      ? "Escreves textos de ambito para propostas comerciais de construcao em portugues de Portugal. Tom profissional, claro e conciso. Sem markdown."
      : "Listas exclusoes tipicas para propostas de construcao em portugues de Portugal. Uma exclusao por linha, sem numeracao, sem markdown.";

  const user =
    field === "scope"
      ? `Empresa: ${organizationName}
Orcamento: ${estimate.name} (${estimate.code})
Cliente: ${estimate.client_name ?? "nao indicado"}
Linhas:
${linesSummary || "(sem linhas)"}

Atividades: ${activityNames.join(", ") || "geral"}

Redige 2-4 paragrafos de introducao/ambito para a proposta.`
      : `Empresa: ${organizationName}
Orcamento: ${estimate.name}
Tipo de trabalhos: ${activityNames.join(", ") || "obras gerais"}

Lista 5-8 exclusoes comuns e relevantes, uma por linha.`;

  return { system, user };
}

export async function generateProposalField(
  field: ProposalAiField,
  estimate: EstimateRow,
  items: EstimateItemRow[],
  activities: Activity[],
  organizationName: string,
): Promise<{ text: string; source: "ai" | "template" }> {
  const activityNames = uniqueActivityNames(items, activities);

  if (!isOpenAiConfigured()) {
    return {
      text: field === "scope" ? templateScope(estimate, activityNames) : templateExclusions(),
      source: "template",
    };
  }

  const { system, user } = buildPrompt(field, estimate, items, activities, organizationName);
  const text = await chatCompletion(system, user);

  return { text, source: "ai" };
}

export async function generateActivityDescription(
  activity: Pick<Activity, "name" | "code" | "unit" | "category">,
  organizationName: string,
): Promise<{ text: string; source: "ai" | "template" }> {
  const template = `${activity.name} (${activity.code}) — unidade: ${activity.unit}${
    activity.category ? `, categoria: ${activity.category}` : ""
  }. Atividade padrao do catalogo ${organizationName}.`;

  if (!isOpenAiConfigured()) {
    return { text: template, source: "template" };
  }

  const text = await chatCompletion(
    "Descreves atividades de construcao em portugues de Portugal em 1-2 frases. Sem markdown.",
    `Atividade: ${activity.name}
Codigo: ${activity.code}
Unidade: ${activity.unit}
Categoria: ${activity.category ?? "geral"}
Empresa: ${organizationName}`,
  );

  return { text, source: "ai" };
}
