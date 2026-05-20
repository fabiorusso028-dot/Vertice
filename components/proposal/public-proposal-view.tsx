"use client";

import { useCallback, useEffect, useState } from "react";
import { ClientProposalPreview } from "@/components/proposal/client-proposal-preview";
import {
  buildClientProposalFromPublicPayload,
  parsePublicProposalPayload,
} from "@/lib/proposals/public-proposal";
import { parseDbError } from "@/lib/supabase/parse-db-error";
import { createClient } from "@/lib/supabase/client";
import type { EstimateRow, Organization } from "@/lib/types/database";

type PublicProposalViewProps = {
  token: string;
};

export function PublicProposalView({ token }: PublicProposalViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    estimate: Pick<EstimateRow, "code" | "client_name">;
    organization: Pick<Organization, "name" | "currency">;
    title: string;
    proposal: ReturnType<typeof buildClientProposalFromPublicPayload>;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("get_public_proposal", {
      p_token: token,
    });

    setLoading(false);

    if (rpcError) {
      const parsed = parseDbError(rpcError.message);
      setError(
        parsed.isMissingTable || rpcError.message.includes("get_public_proposal")
          ? "Portal cliente indisponivel. Execute a migracao 007 no Supabase."
          : rpcError.message,
      );
      return;
    }

    const payload = parsePublicProposalPayload(data);
    if (!payload) {
      setError("Link invalido, expirado ou proposta nao publicada.");
      return;
    }

    setPreview({
      estimate: {
        code: payload.estimateCode,
        client_name: payload.clientName,
      },
      organization: {
        name: payload.organizationName,
        currency: payload.organizationCurrency,
      },
      title: payload.title,
      proposal: buildClientProposalFromPublicPayload(payload),
    });
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <p className="text-center text-sm text-muted-foreground">A carregar proposta...</p>
    );
  }

  if (error || !preview) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border bg-card p-8 text-center">
        <p className="text-sm text-destructive">{error ?? "Proposta nao encontrada."}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <ClientProposalPreview
        estimate={preview.estimate}
        organization={preview.organization}
        proposal={preview.proposal}
        title={preview.title}
      />
    </div>
  );
}
