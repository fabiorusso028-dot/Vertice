"use client";

import { useCallback, useEffect, useState } from "react";
import { Boxes, ClipboardList, TrendingUp, Wrench } from "lucide-react";
import Link from "next/link";

import { EstimatePipeline } from "@/components/dashboard/estimate-pipeline";
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner";
import { ProfitabilityOverview } from "@/components/dashboard/profitability-overview";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  loadDashboardBundle,
  type DashboardBundle,
} from "@/lib/dashboard/load-dashboard-client";

type DashboardPageClientProps = {
  orgId: string | null;
};

export function DashboardPageClient({ orgId }: DashboardPageClientProps) {
  const [data, setData] = useState<DashboardBundle | null>(null);
  const [loading, setLoading] = useState(Boolean(orgId));
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!orgId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    const result = await loadDashboardBundle(orgId);
    setLoading(false);

    if (result.error || !result.data) {
      setLoadError(result.error ?? "Dados indisponiveis.");
      return;
    }

    setData(result.data);
  }, [orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!orgId) {
    return (
      <p className="text-sm text-destructive">
        Nenhuma empresa ativa. Use o selector na barra lateral ou crie uma em Empresas.
      </p>
    );
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar dashboard...</p>;
  }

  if (loadError || !data) {
    return (
      <LoadErrorPanel
        title="Erro ao carregar dashboard"
        message={loadError ?? "Dados indisponiveis."}
        onRetry={() => void load()}
        backHref="/estimates"
        backLabel="Ver orcamentos"
      />
    );
  }

  return (
    <>
      <OnboardingBanner activityCount={data.activityCount} estimateCount={data.estimateCount} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Orcamentos</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.estimateCount}</p>
            <CardDescription>Orcamentos da organizacao</CardDescription>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/estimates" prefetch={false}>
                Ver orcamentos
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Atividades</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.activityCount}</p>
            <CardDescription>Catalogo de atividades</CardDescription>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/databases/activities">Gerir atividades</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Materiais</CardTitle>
            <Boxes className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.materialCount}</p>
            <CardDescription>Catalogo de materiais</CardDescription>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/databases/materials">Gerir materiais</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Modelos</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.templateCount}</p>
            <CardDescription>Modelos ativos</CardDescription>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/templates">Ver modelos</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {data.pipeline ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Pipeline comercial</CardTitle>
              <CardDescription>Estados e valores dos orcamentos</CardDescription>
            </CardHeader>
            <CardContent>
              <EstimatePipeline stats={data.pipeline} currency={data.currency} />
            </CardContent>
          </Card>
        ) : null}

        {data.profitability ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-medium">Rentabilidade</CardTitle>
                <CardDescription>Margens dos orcamentos recentes</CardDescription>
              </div>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <ProfitabilityOverview overview={data.profitability} />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  );
}
