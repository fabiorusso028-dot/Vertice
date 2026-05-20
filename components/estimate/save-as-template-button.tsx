"use client";

import Link from "next/link";
import { useState } from "react";
import { FileStack } from "lucide-react";

import { parseDbError } from "@/lib/supabase/parse-db-error";

import { FormDialog } from "@/components/ui/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { itemsToTemplateSnapshot } from "@/lib/templates/snapshot";
import { createClient } from "@/lib/supabase/client";
import type { EstimateItemRow } from "@/lib/types/database";

type SaveAsTemplateButtonProps = {
  orgId: string;
  estimateId: string;
  estimateName: string;
  items: EstimateItemRow[];
};

export function SaveAsTemplateButton({
  orgId,
  estimateId,
  estimateName,
  items,
}: SaveAsTemplateButtonProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(`${estimateName} (modelo)`);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;

    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: insertError } = await supabase.from("templates").insert({
      org_id: orgId,
      name: name.trim(),
      source_estimate_id: estimateId,
      items: itemsToTemplateSnapshot(items),
    });

    setPending(false);

    if (insertError) {
      const parsed = parseDbError(insertError.message);
      setError(parsed.isMissingTable ? parsed.hint : insertError.message);
      return;
    }

    setSuccess(true);
    setOpen(false);
    setError(null);
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <FileStack className="mr-1 h-3.5 w-3.5" />
        Guardar como modelo
      </Button>

      {success ? (
        <span className="text-xs text-primary">
          Modelo guardado.{" "}
          <Link href="/templates" className="underline">
            Ver modelos
          </Link>
        </span>
      ) : null}

      <FormDialog
        open={open}
        title="Guardar como modelo"
        description="Reutilize estas linhas em novos orcamentos."
        onClose={() => setOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="templateName">Nome do modelo</Label>
            <Input
              id="templateName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <p className="text-xs text-muted-foreground">{items.length} linha(s) serao guardadas.</p>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending || items.length === 0}>
              {pending ? "A guardar..." : "Guardar"}
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  );
}
