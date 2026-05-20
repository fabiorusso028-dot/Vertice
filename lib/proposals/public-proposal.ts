import { parseOptionalItems } from "@/lib/proposals/build-client-proposal";
import type { ClientProposal, ProposalSection } from "@/lib/types/estimate";

export type PublicProposalLineItem = {
  groupLabel: string;
  description: string;
  quantity: number;
  unit: string;
};

export type PublicProposalPayload = {
  organizationName: string;
  organizationCurrency: string;
  estimateCode: string;
  clientName: string | null;
  title: string;
  scopeIntro: string;
  exclusions: string;
  observations: string;
  finalValue: number;
  optionalItems: unknown;
  lineItems: PublicProposalLineItem[];
};

export function parsePublicProposalPayload(raw: unknown): PublicProposalPayload | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const data = raw as Record<string, unknown>;
  const lineItemsRaw = Array.isArray(data.lineItems) ? data.lineItems : [];

  const lineItems: PublicProposalLineItem[] = lineItemsRaw
    .filter((row): row is Record<string, unknown> => typeof row === "object" && row != null)
    .map((row) => ({
      groupLabel: String(row.groupLabel ?? "Trabalhos"),
      description: String(row.description ?? "Item"),
      quantity: Number(row.quantity ?? 0),
      unit: String(row.unit ?? ""),
    }));

  return {
    organizationName: String(data.organizationName ?? ""),
    organizationCurrency: String(data.organizationCurrency ?? "EUR"),
    estimateCode: String(data.estimateCode ?? ""),
    clientName: data.clientName != null ? String(data.clientName) : null,
    title: String(data.title ?? ""),
    scopeIntro: String(data.scopeIntro ?? ""),
    exclusions: String(data.exclusions ?? ""),
    observations: String(data.observations ?? ""),
    finalValue: Number(data.finalValue ?? 0),
    optionalItems: data.optionalItems,
    lineItems,
  };
}

export function buildClientProposalFromPublicPayload(
  payload: PublicProposalPayload,
): ClientProposal {
  const sectionsMap = new Map<string, ProposalSection>();

  for (const row of payload.lineItems) {
    const group = row.groupLabel.trim() || "Trabalhos";
    const entry = sectionsMap.get(group) ?? { title: group, items: [] };
    entry.items.push({
      description: row.description,
      quantity: row.quantity,
      unit: row.unit,
    });
    sectionsMap.set(group, entry);
  }

  const exclusions = payload.exclusions
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    sections: Array.from(sectionsMap.values()),
    scopeIntro: payload.scopeIntro,
    exclusions,
    observations: payload.observations,
    optionalItems: parseOptionalItems(payload.optionalItems),
    finalValue: payload.finalValue,
  };
}
