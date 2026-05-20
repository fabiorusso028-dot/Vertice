"use client";

import { useCallback, useEffect, useState } from "react";

import { AuditLogTable } from "@/components/audit/audit-log-table";
import { Button } from "@/components/ui/button";
import { parseDbError } from "@/lib/supabase/parse-db-error";
import { createClient } from "@/lib/supabase/client";
import type { AuditLogRow } from "@/lib/types/phase3";

type AuditLogViewProps = {
  orgId: string;
};

export function AuditLogView({ orgId }: AuditLogViewProps) {
  const [entries, setEntries] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("audit_log")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false })
      .limit(50);

    setLoading(false);

    if (error) {
      const parsed = parseDbError(error.message);
      setLoadError(
        parsed.isMissingTable
          ? `${parsed.hint} Depois execute 006_phase3_audit_fix.sql.`
          : `${error.message}. ${parsed.hint}`,
      );
      return;
    }

    setEntries(
      (data ?? []).map((row) => ({
        id: row.id,
        org_id: row.org_id,
        table_name: row.table_name,
        record_id: row.record_id,
        action: row.action as AuditLogRow["action"],
        old_data: row.old_data as Record<string, unknown> | null,
        new_data: row.new_data as Record<string, unknown> | null,
        user_id: row.user_id,
        created_at: row.created_at,
      })),
    );
  }, [orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar historico...</p>;
  }

  if (loadError) {
    return (
      <div className="space-y-3">
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          <p className="font-medium">Erro ao carregar historico</p>
          <p>{loadError}</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
          Atualizar
        </Button>
      </div>
      <AuditLogTable entries={entries} />
    </div>
  );
}
