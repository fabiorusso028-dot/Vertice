"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { statusLabels, type EstimateStatus } from "@/lib/constants/estimate-status";
import { parseDbError } from "@/lib/supabase/parse-db-error";
import { createClient } from "@/lib/supabase/client";
import type { EstimateRow } from "@/lib/types/database";

type EstimateWorkflowProps = {
  estimate: EstimateRow;
  onEstimateChange?: (estimate: EstimateRow) => void;
};

const ESTIMATE_FIELDS =
  "id, code, name, status, version, updated_at, org_id, client_name, overhead_pct, margin_pct, final_price_override, internal_notes, created_at, created_by, client_id";

const nextStatus: Partial<Record<EstimateStatus, EstimateStatus>> = {
  draft: "review",
  review: "approved",
  approved: "archived",
};

function currentVersion(estimate: EstimateRow): number {
  const v = Number(estimate.version);
  return Number.isFinite(v) && v >= 1 ? v : 1;
}

export function EstimateWorkflow({ estimate: initial, onEstimateChange }: EstimateWorkflowProps) {
  const [estimate, setEstimate] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setEstimate(initial);
  }, [initial]);

  useEffect(() => {
    let cancelled = false;

    async function refreshFromServer() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("estimates")
        .select(ESTIMATE_FIELDS)
        .eq("id", initial.id)
        .maybeSingle();

      if (cancelled || loadError || !data) {
        return;
      }

      setEstimate(data);
      onEstimateChange?.(data);
    }

    void refreshFromServer();

    return () => {
      cancelled = true;
    };
  }, [initial.id, onEstimateChange]);

  const status = estimate.status as EstimateStatus;
  const forward = nextStatus[status];
  const version = currentVersion(estimate);

  function applyEstimate(next: EstimateRow) {
    setEstimate(next);
    onEstimateChange?.(next);
  }

  async function updateEstimate(patch: { status?: string; version?: number }) {
    setPending(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("estimates")
      .update(patch)
      .eq("id", estimate.id)
      .select(ESTIMATE_FIELDS)
      .maybeSingle();

    setPending(false);

    if (updateError) {
      const parsed = parseDbError(updateError.message);
      setError(
        parsed.isMissingTable
          ? parsed.hint
          : `${updateError.message}${parsed.hint ? ` — ${parsed.hint}` : ""}`,
      );
      return null;
    }

    if (!data) {
      setError(
        "Nenhuma linha atualizada. Confirme migracao 006 no Supabase ou permissoes RLS do orcamento.",
      );
      return null;
    }

    applyEstimate(data);
    return data;
  }

  async function advanceStatus() {
    if (!forward) return;
    const data = await updateEstimate({ status: forward });
    if (data) {
      setSuccess(`Estado: ${statusLabels[forward]}.`);
    }
  }

  async function publishVersion() {
    const nextVersion = version + 1;
    const data = await updateEstimate({
      version: nextVersion,
      status: status === "draft" ? "review" : status,
    });

    if (data) {
      let successMessage = `Versao ${nextVersion} publicada. Registo em Historico (se migracao 005/006 aplicada).`;

      try {
        const webhookResponse = await fetch("/api/webhooks/dispatch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            estimateId: estimate.id,
            event: "estimate.published",
          }),
        });

        if (webhookResponse.ok) {
          const webhookBody = (await webhookResponse.json()) as {
            dispatched?: number;
            delivered?: number;
            failed?: number;
          };
          const dispatched = webhookBody.dispatched ?? 0;
          if (dispatched > 0) {
            const delivered = webhookBody.delivered ?? 0;
            const failed = webhookBody.failed ?? 0;
            successMessage += ` Webhooks: ${delivered}/${dispatched} entregues`;
            if (failed > 0) {
              successMessage += ` (${failed} falharam — ver migracao 013 e URL do destino).`;
            }
            successMessage += ".";
          }
        }
      } catch {
        successMessage += " Webhooks: nao foi possivel contactar o servidor de envio.";
      }

      setSuccess(successMessage);
    }
  }

  async function revertToDraft() {
    const data = await updateEstimate({ status: "draft" });
    if (data) {
      setSuccess("Voltou a rascunho.");
    }
  }

  const nextPublishVersion = version + 1;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
        {statusLabels[status] ?? estimate.status}
        {` · v${version}`}
      </span>

      {forward ? (
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => void advanceStatus()}>
          {forward === "review"
            ? "Enviar para revisao"
            : forward === "approved"
              ? "Aprovar"
              : "Arquivar"}
        </Button>
      ) : null}

      {status !== "archived" ? (
        <Button type="button" size="sm" variant="secondary" disabled={pending} onClick={() => void publishVersion()}>
          {pending ? "A publicar..." : `Publicar versao ${nextPublishVersion}`}
        </Button>
      ) : null}

      {status !== "draft" && status !== "archived" ? (
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => void revertToDraft()}>
          Voltar a rascunho
        </Button>
      ) : null}

      {success ? (
        <p className="w-full text-xs text-primary">
          {success}{" "}
          <Link href="/audit" className="underline">
            Abrir historico
          </Link>
        </p>
      ) : null}
      {error ? <p className="w-full text-xs text-destructive">{error}</p> : null}
      {status !== "archived" ? (
        <p className="w-full text-xs text-muted-foreground">
          {version === 1
            ? "Versao 1 = rascunho inicial. A primeira publicacao passa para versao 2."
            : `Versao atual ${version}. A proxima publicacao grava a versao ${nextPublishVersion} no historico.`}
        </p>
      ) : null}
    </div>
  );
}
