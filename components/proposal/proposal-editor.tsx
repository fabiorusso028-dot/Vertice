"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AiProposalAssist } from "@/components/proposal/ai-proposal-assist";
import { ClientProposalPreview } from "@/components/proposal/client-proposal-preview";
import { ProposalSharePanel } from "@/components/proposal/proposal-share-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildClientProposal } from "@/lib/proposals/build-client-proposal";
import { createClient } from "@/lib/supabase/client";
import type {
  Activity,
  EstimateItemRow,
  EstimateRow,
  Organization,
  ProposalRow,
} from "@/lib/types/database";

type ProposalEditorProps = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  activities: Activity[];
  organization: Organization;
  proposal: ProposalRow;
  suggestedFinalValue: number;
};

export function ProposalEditor({
  estimate,
  items,
  activities,
  organization,
  proposal: initialProposal,
  suggestedFinalValue,
}: ProposalEditorProps) {
  const router = useRouter();
  const [proposal, setProposal] = useState(initialProposal);
  const [title, setTitle] = useState(initialProposal.title);
  const [scopeIntro, setScopeIntro] = useState(initialProposal.scope_intro ?? "");
  const [observations, setObservations] = useState(initialProposal.observations ?? "");
  const [exclusions, setExclusions] = useState(initialProposal.exclusions ?? "");
  const [finalValue, setFinalValue] = useState(
    String(initialProposal.final_value ?? suggestedFinalValue),
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const preview = buildClientProposal(estimate, items, activities, {
    ...proposal,
    title,
    scope_intro: scopeIntro,
    observations,
    exclusions,
    final_value: Number(finalValue) || 0,
  });

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const { data, error: saveError } = await supabase
      .from("proposals")
      .update({
        title: title.trim(),
        scope_intro: scopeIntro.trim() || null,
        observations: observations.trim() || null,
        exclusions: exclusions.trim() || null,
        final_value: Number(finalValue) || 0,
      })
      .eq("id", proposal.id)
      .select()
      .maybeSingle();

    setPending(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    if (!data) {
      setError("Nao foi possivel guardar a proposta.");
      return;
    }

    setProposal(data);
    setSuccess("Proposta guardada.");
    router.refresh();
  }

  function applyCalculatedValue() {
    setFinalValue(String(suggestedFinalValue));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/estimates/${estimate.id}`}>Voltar ao orcamento</Link>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={applyCalculatedValue}>
          Usar valor calculado
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={handleSave} className="space-y-4 rounded-lg border p-4 print:hidden">
          <h3 className="text-sm font-semibold">Editar proposta</h3>

          <AiProposalAssist
            estimateId={estimate.id}
            onScope={setScopeIntro}
            onExclusions={setExclusions}
          />

          <ProposalSharePanel proposal={proposal} onProposalChange={setProposal} />

          <div className="space-y-2">
            <Label htmlFor="title">Titulo</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="scopeIntro">Ambito / introducao</Label>
            <textarea
              id="scopeIntro"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={scopeIntro}
              onChange={(e) => setScopeIntro(e.target.value)}
              placeholder="Descricao do ambito dos trabalhos..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exclusions">Exclusoes (uma por linha)</Label>
            <textarea
              id="exclusions"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={exclusions}
              onChange={(e) => setExclusions(e.target.value)}
              placeholder="Ex.: Nao inclui licencas municipais"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="observations">Observacoes</Label>
            <textarea
              id="observations"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="finalValue">Valor final ({organization.currency})</Label>
            <Input
              id="finalValue"
              type="number"
              step="0.01"
              min="0"
              value={finalValue}
              onChange={(e) => setFinalValue(e.target.value)}
              required
            />
          </div>

          {error ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : null}
          {success ? (
            <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{success}</p>
          ) : null}

          <Button type="submit" disabled={pending}>
            {pending ? "A guardar..." : "Guardar proposta"}
          </Button>
        </form>

        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Pre-visualizacao cliente</p>
          <ClientProposalPreview
            estimate={estimate}
            organization={organization}
            proposal={preview}
            title={title}
          />
        </div>
      </div>
    </div>
  );
}
