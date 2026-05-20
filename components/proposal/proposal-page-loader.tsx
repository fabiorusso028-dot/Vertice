"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ProposalEditor } from "@/components/proposal/proposal-editor";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { PrintButton } from "@/components/ui/print-button";
import { Button } from "@/components/ui/button";
import { loadEstimateBundle } from "@/lib/estimates/load-estimate-bundle";
import { loadOrCreateProposalClient } from "@/lib/proposals/load-or-create-proposal-client";
import { defaultFinalPrice } from "@/lib/proposals/build-client-proposal";
import type { Activity, EstimateItemRow, EstimateRow, Organization, ProposalRow } from "@/lib/types/database";

type ProposalPageLoaderProps = {
  estimateId: string;
  orgId: string;
};

type LoadedProposalData = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  activities: Activity[];
  organization: Organization;
  proposal: ProposalRow;
  suggestedFinalValue: number;
};

export function ProposalPageLoader({ estimateId, orgId }: ProposalPageLoaderProps) {
  const [data, setData] = useState<LoadedProposalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const bundleResult = await loadEstimateBundle(estimateId, orgId);
    if (bundleResult.error || !bundleResult.data) {
      setLoading(false);
      setLoadError(bundleResult.error ?? "Dados indisponiveis.");
      return;
    }

    const { estimate, items, activities, organization } = bundleResult.data;

    const proposalResult = await loadOrCreateProposalClient(orgId, estimate, items);
    if (proposalResult.error || !proposalResult.data) {
      setLoading(false);
      setLoadError(proposalResult.error ?? "Proposta indisponivel.");
      return;
    }

    setLoading(false);
    setData({
      estimate,
      items,
      activities,
      organization,
      proposal: proposalResult.data,
      suggestedFinalValue: defaultFinalPrice(
        estimate,
        items,
        Number(estimate.overhead_pct),
        Number(estimate.margin_pct),
      ),
    });
  }, [estimateId, orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar proposta...</p>;
  }

  if (loadError || !data) {
    return (
      <LoadErrorPanel
        title="Erro ao carregar proposta"
        message={loadError ?? "Dados indisponiveis."}
        onRetry={() => void load()}
        backHref={`/estimates/${estimateId}`}
        backLabel="Voltar ao orcamento"
      />
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2 print:hidden">
        <PrintButton />
        <Button asChild variant="outline" size="sm">
          <Link href={`/estimates/${estimateId}/internal`}>PDF interno</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/estimates/${estimateId}`}>Editor orcamento</Link>
        </Button>
      </div>
      <ProposalEditor
        key={data.proposal.id}
        estimate={data.estimate}
        items={data.items}
        activities={data.activities}
        organization={data.organization}
        proposal={data.proposal}
        suggestedFinalValue={data.suggestedFinalValue}
      />
    </>
  );
}
