"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { statusLabels } from "@/lib/constants/estimate-status";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import { createClient } from "@/lib/supabase/client";
import type { EstimateRow } from "@/lib/types/database";

type EstimatesListProps = {
  orgId: string;
};

export function EstimatesList({ orgId }: EstimatesListProps) {
  const [estimates, setEstimates] = useState<EstimateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("estimates")
      .select("*")
      .eq("org_id", orgId)
      .order("updated_at", { ascending: false });

    setLoading(false);

    if (error) {
      setLoadError(formatLoadErrorMessage(error.message));
      return;
    }

    setEstimates(data ?? []);
  }, [orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar orcamentos...</p>;
  }

  if (loadError) {
    return (
      <LoadErrorPanel
        title="Erro ao carregar orcamentos"
        message={loadError}
        onRetry={() => void load()}
        backHref="/"
        backLabel="Ir para o dashboard"
      />
    );
  }

  if (estimates.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum orcamento encontrado.{" "}
        <Link href="/estimates/new" className="text-primary underline">
          Criar o primeiro
        </Link>
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3 font-medium">Codigo</th>
            <th className="px-4 py-3 font-medium">Nome</th>
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3 font-medium">Versao</th>
            <th className="px-4 py-3 font-medium text-right">Acao</th>
          </tr>
        </thead>
        <tbody>
          {estimates.map((estimate) => (
            <tr key={estimate.id} className="border-b last:border-0">
              <td className="px-4 py-3 font-mono text-xs">{estimate.code}</td>
              <td className="px-4 py-3">{estimate.name}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {estimate.client_name ?? "\u2014"}
              </td>
              <td className="px-4 py-3">
                {statusLabels[estimate.status as keyof typeof statusLabels] ?? estimate.status}
              </td>
              <td className="px-4 py-3 tabular-nums">v{estimate.version}</td>
              <td className="px-4 py-3 text-right">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/estimates/${estimate.id}`}>Abrir</Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
