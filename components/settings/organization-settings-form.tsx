"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import type { Organization } from "@/lib/types/database";

type OrganizationSettingsFormProps = {
  organization: Organization;
};

function formatSaveError(message: string): string {
  if (
    message.includes("Cannot coerce the result to a single JSON object") ||
    message.includes("JSON object requested, multiple (or no) rows returned")
  ) {
    return (
      "Sem permissao para guardar a organizacao. No Supabase SQL Editor, execute o ficheiro " +
      "supabase/migrations/003_org_update_policy.sql e tente novamente."
    );
  }
  return message;
}

export function OrganizationSettingsForm({ organization }: OrganizationSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(organization.name);
  const [overhead, setOverhead] = useState(String(organization.default_overhead_pct));
  const [margin, setMargin] = useState(String(organization.default_margin_pct));
  const [currency, setCurrency] = useState(organization.currency);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    const overheadNum = Number(overhead);
    const marginNum = Number(margin);

    if (!name.trim()) {
      setError("O nome da empresa e obrigatorio.");
      setPending(false);
      return;
    }

    if (Number.isNaN(overheadNum) || Number.isNaN(marginNum)) {
      setError("Overhead e margem devem ser numeros validos.");
      setPending(false);
      return;
    }

    const supabase = createClient();
    const { data, error: saveError } = await supabase
      .from("organizations")
      .update({
        name: name.trim(),
        default_overhead_pct: overheadNum,
        default_margin_pct: marginNum,
        currency: currency.trim().toUpperCase(),
      })
      .eq("id", organization.id)
      .select();

    setPending(false);

    if (saveError) {
      setError(formatSaveError(saveError.message));
      return;
    }

    if (!data || data.length === 0) {
      setError(formatSaveError("Cannot coerce the result to a single JSON object"));
      return;
    }

    setSuccess("Definicoes guardadas.");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div>
        <Label htmlFor="orgName">Nome da empresa</Label>
        <Input id="orgName" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="overhead">Overhead padrao (%)</Label>
          <Input
            id="overhead"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={overhead}
            onChange={(e) => setOverhead(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="margin">Margem padrao (%)</Label>
          <Input
            id="margin"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={margin}
            onChange={(e) => setMargin(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="currency">Moeda</Label>
        <Input
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value.toUpperCase())}
          maxLength={3}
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
        {pending ? "A guardar..." : "Guardar definicoes"}
      </Button>
    </form>
  );
}
