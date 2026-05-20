"use client";

import { useEffect, useState } from "react";

import { FormDialog } from "@/components/ui/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { validateFinalPriceOverride } from "@/lib/validation/estimate";

type OverrideModalProps = {
  open: boolean;
  onClose: () => void;
  estimateId: string;
  calculatedPrice: number;
  currentOverride: number | null;
  currency: string;
  onSaved: (override: number | null) => void;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function OverrideModal({
  open,
  onClose,
  estimateId,
  calculatedPrice,
  currentOverride,
  currency,
  onSaved,
}: OverrideModalProps) {
  const [value, setValue] = useState(
    currentOverride != null ? String(currentOverride) : String(calculatedPrice),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setValue(
        currentOverride != null ? String(currentOverride) : String(calculatedPrice),
      );
      setError(null);
    }
  }, [open, currentOverride, calculatedPrice]);

  async function save(override: number | null) {
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: saveError } = await supabase
      .from("estimates")
      .update({ final_price_override: override })
      .eq("id", estimateId);

    setPending(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    onSaved(override);
    onClose();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = Number(value);
    const validation = validateFinalPriceOverride(parsed, calculatedPrice);

    if (validation.error) {
      setError(validation.error);
      return;
    }

    if (validation.warning && !window.confirm(validation.warning)) {
      return;
    }

    await save(parsed);
  }

  return (
    <FormDialog
      open={open}
      title="Preco final manual"
      description="Bloqueia o valor apresentado ao cliente, independentemente do calculo automatico."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Valor calculado:{" "}
          <span className="font-medium text-foreground">
            {formatMoney(calculatedPrice, currency)}
          </span>
        </p>

        <div className="space-y-2">
          <Label htmlFor="overrideValue">Preco final ({currency})</Label>
          <Input
            id="overrideValue"
            type="number"
            step="0.01"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </div>

        {error ? (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => save(null)}
          >
            Usar calculado
          </Button>
          <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "A guardar..." : "Guardar"}
          </Button>
        </div>
      </form>
    </FormDialog>
  );
}
