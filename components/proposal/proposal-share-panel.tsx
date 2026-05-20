"use client";

import { useMemo, useState } from "react";
import { Copy, Link2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { parseDbError } from "@/lib/supabase/parse-db-error";
import { createClient } from "@/lib/supabase/client";
import type { ProposalRow } from "@/lib/types/database";

type ProposalSharePanelProps = {
  proposal: ProposalRow;
  onProposalChange: (proposal: ProposalRow) => void;
};

function publicShareUrl(token: string): string {
  const base =
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001");
  return `${base.replace(/\/$/, "")}/p/${token}`;
}

export function ProposalSharePanel({ proposal, onProposalChange }: ProposalSharePanelProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const shareToken = proposal.share_token;
  const publicEnabled = Boolean(proposal.public_enabled);
  const shareUrl = useMemo(
    () => (shareToken ? publicShareUrl(shareToken) : ""),
    [shareToken],
  );

  async function updateShare(patch: {
    public_enabled?: boolean;
    share_token?: string;
  }) {
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("proposals")
      .update(patch)
      .eq("id", proposal.id)
      .select()
      .maybeSingle();

    setPending(false);

    if (updateError) {
      const parsed = parseDbError(updateError.message);
      setError(
        parsed.isMissingTable || updateError.message.includes("share_token")
          ? "Execute a migracao 007_proposal_public_portal.sql no Supabase."
          : updateError.message,
      );
      return;
    }

    if (!data) {
      setError("Nao foi possivel atualizar o link de partilha.");
      return;
    }

    onProposalChange(data);
  }

  async function handleToggle(enabled: boolean) {
    await updateShare({ public_enabled: enabled });
  }

  async function handleRegenerateToken() {
    const newToken = crypto.randomUUID();
    await updateShare({ share_token: newToken, public_enabled: true });
  }

  async function handleCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Nao foi possivel copiar o link.");
    }
  }

  if (!shareToken) {
    return (
      <p className="text-sm text-muted-foreground">
        Link de partilha indisponivel. Execute a migracao 007 no Supabase.
      </p>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold">Portal cliente</h3>
      </div>
      <p className="text-xs text-muted-foreground">
        Link publico so de leitura — sem custos internos nem dados da equipa.
      </p>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="publicEnabled"
          className="h-4 w-4 rounded border"
          checked={publicEnabled}
          disabled={pending}
          onChange={(e) => void handleToggle(e.target.checked)}
        />
        <Label htmlFor="publicEnabled" className="text-sm font-normal">
          Ativar link para o cliente
        </Label>
      </div>

      {publicEnabled ? (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Link da proposta</Label>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => void handleCopy()}
            >
              <Copy className="h-4 w-4" />
              {copied ? "Copiado" : "Copiar"}
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => void handleRegenerateToken()}
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" />
            Gerar novo link (invalida o anterior)
          </Button>
        </div>
      ) : null}

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
