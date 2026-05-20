"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import type { Organization } from "@/lib/types/database";

type NewEstimateFormProps = {
  organization: Organization;
  userId: string;
};

function nextEstimateCode(existingCount: number) {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 1).padStart(4, "0");
  return `ORC-${year}-${seq}`;
}

export function NewEstimateForm({ organization, userId }: NewEstimateFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    if (!name.trim()) {
      setError("O nome do orcamento e obrigatorio.");
      setPending(false);
      return;
    }

    const supabase = createClient();

    const { count } = await supabase
      .from("estimates")
      .select("*", { count: "exact", head: true })
      .eq("org_id", organization.id);

    const code = nextEstimateCode(count ?? 0);

    const { data, error: insertError } = await supabase
      .from("estimates")
      .insert({
        org_id: organization.id,
        code,
        name: name.trim(),
        client_name: clientName.trim() || null,
        status: "draft",
        overhead_pct: organization.default_overhead_pct,
        margin_pct: organization.default_margin_pct,
        created_by: userId,
      })
      .select()
      .maybeSingle();

    setPending(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    if (!data) {
      setError(
        "Nao foi possivel criar o orcamento. Execute supabase/migrations/004_estimates_schema.sql no Supabase.",
      );
      return;
    }

    router.push(`/estimates/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome do orcamento</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Remodelacao cozinha"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="clientName">Cliente</Label>
        <Input
          id="clientName"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Nome do cliente"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Overhead {organization.default_overhead_pct}% · Margem {organization.default_margin_pct}% ·{" "}
        {organization.currency}
      </p>
      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "A criar..." : "Criar e abrir editor"}
      </Button>
    </form>
  );
}
