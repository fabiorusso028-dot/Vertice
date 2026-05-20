"use client";

import { useCallback, useEffect, useState } from "react";

import { OrganizationSettingsForm } from "@/components/settings/organization-settings-form";
import { LoadErrorPanel } from "@/components/ui/load-error-panel";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import type { Organization } from "@/lib/types/database";

type OrganizationSettingsSectionProps = {
  orgId: string;
};

export function OrganizationSettingsSection({ orgId }: OrganizationSettingsSectionProps) {
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const supabase = createClient();
    const { data, error } = await supabase.from("organizations").select("*").eq("id", orgId).single();

    setLoading(false);

    if (error || !data) {
      setLoadError(formatLoadErrorMessage(error?.message ?? "Organizacao nao encontrada."));
      return;
    }

    setOrg(data as Organization);
  }, [orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar organizacao...</p>;
  }

  if (loadError || !org) {
    return (
      <LoadErrorPanel
        title="Nao foi possivel carregar a organizacao"
        message={loadError ?? "Dados indisponiveis."}
        onRetry={() => void load()}
        backHref="/"
        backLabel="Ir para o dashboard"
      />
    );
  }

  return <OrganizationSettingsForm organization={org} />;
}
