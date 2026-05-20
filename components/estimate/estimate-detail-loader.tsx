"use client";

import { useCallback, useEffect, useState } from "react";

import { EstimateEditor } from "@/components/estimate/estimate-editor";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { consumeEstimateBanner } from "@/lib/constants/session-banners";
import { loadEstimateBundle, type EstimateBundle } from "@/lib/estimates/load-estimate-bundle";

type EstimateDetailLoaderProps = {
  estimateId: string;
  orgId: string;
};

export function EstimateDetailLoader({ estimateId, orgId }: EstimateDetailLoaderProps) {
  const [data, setData] = useState<EstimateBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    setBanner(consumeEstimateBanner());
  }, []);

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
    return <p className="text-sm text-muted-foreground">A carregar orcamento...</p>;
  }

  if (loadError || !data) {
    return (
      <LoadErrorPanel
        title="Erro ao carregar orcamento"
        message={loadError ?? "Dados indisponiveis."}
        onRetry={() => void load()}
        backHref="/estimates"
        backLabel="Voltar a lista"
      />
    );
  }

  return (
    <div className="space-y-4">
      {banner ? (
        <p className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
          {banner}
        </p>
      ) : null}
      <EstimateEditor
        key={data.estimate.id}
        estimate={data.estimate}
        items={data.items}
        activities={data.activities}
        organization={data.organization}
      />
    </div>
  );
}
