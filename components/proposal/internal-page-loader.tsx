"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { InternalEstimatePreview } from "@/components/proposal/internal-estimate-preview";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { PrintButton } from "@/components/ui/print-button";
import { Button } from "@/components/ui/button";
import { loadEstimateBundle, type EstimateBundle } from "@/lib/estimates/load-estimate-bundle";

type InternalPageLoaderProps = {
  estimateId: string;
  orgId: string;
};

export function InternalPageLoader({ estimateId, orgId }: InternalPageLoaderProps) {
  const [data, setData] = useState<EstimateBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const result = await loadEstimateBundle(estimateId, orgId);
    setLoading(false);

    if (result.error || !result.data) {
      setLoadError(result.error ?? "Dados indisponiveis.");
      return;
    }

    setData(result.data);
  }, [estimateId, orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar PDF interno...</p>;
  }

  if (loadError || !data) {
    return (
      <LoadErrorPanel
        title="Erro ao carregar orcamento interno"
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
          <Link href={`/estimates/${estimateId}/proposal`}>Proposta cliente</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/estimates/${estimateId}`}>Editor orcamento</Link>
        </Button>
      </div>
      <InternalEstimatePreview
        estimate={data.estimate}
        items={data.items}
        activities={data.activities}
        organization={data.organization}
      />
    </>
  );
}
