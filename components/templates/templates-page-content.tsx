"use client";

import { useCallback, useEffect, useState } from "react";

import { TemplatesManager } from "@/components/templates/templates-manager";
import { parseDbError } from "@/lib/supabase/parse-db-error";
import { createClient } from "@/lib/supabase/client";
import type { Organization } from "@/lib/types/database";
import type { TemplateItemSnapshot, TemplateRow } from "@/lib/types/phase3";

type TemplatesPageContentProps = {
  orgId: string;
  userId: string;
  organization?: Organization;
};

function mapRow(row: Record<string, unknown>): TemplateRow {
  return {
    id: row.id as string,
    org_id: row.org_id as string,
    name: row.name as string,
    source_estimate_id: (row.source_estimate_id as string) ?? null,
    items: (row.items as TemplateItemSnapshot[]) ?? [],
    is_archived: Boolean(row.is_archived),
    created_at: row.created_at as string,
  };
}

export function TemplatesPageContent({
  orgId,
  userId,
  organization: initialOrg,
}: TemplatesPageContentProps) {
  const [organization, setOrganization] = useState<Organization | null>(initialOrg ?? null);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const supabase = createClient();

    let org = organization;
    if (!org) {
      const { data: orgData, error: orgError } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", orgId)
        .single();

      if (orgError || !orgData) {
        setLoading(false);
        setLoadError(orgError?.message ?? "Organizacao nao encontrada.");
        return;
      }
      org = orgData;
      setOrganization(orgData);
    }

    const { data, error } = await supabase
      .from("templates")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      const parsed = parseDbError(error.message);
      setLoadError(parsed.isMissingTable ? parsed.hint : `${error.message}. ${parsed.hint}`);
      return;
    }

    setTemplates((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
  }, [orgId, organization]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar modelos...</p>;
  }

  if (loadError) {
    return (
      <div className="space-y-2 rounded-md bg-destructive/10 p-4 text-sm text-destructive">
        <p className="font-medium">Erro ao carregar modelos</p>
        <p>{loadError}</p>
        <p className="text-xs">
          Se ainda nao executou: <code>005_phase3_templates_audit.sql</code> e depois{" "}
          <code>006_phase3_audit_fix.sql</code> no Supabase.
        </p>
      </div>
    );
  }

  if (!organization) {
    return <p className="text-sm text-destructive">Organizacao nao disponivel.</p>;
  }

  return (
    <TemplatesManager
      organization={organization}
      userId={userId}
      templates={templates}
      onRefresh={load}
    />
  );
}
