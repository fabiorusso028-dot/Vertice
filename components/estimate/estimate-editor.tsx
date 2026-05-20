"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Lock, Plus } from "lucide-react";

import { CostPredictionPanel } from "@/components/estimate/cost-prediction-panel";
import { CostSummaryPanel } from "@/components/estimate/cost-summary-panel";
import { EstimateWorkflow } from "@/components/estimate/estimate-workflow";
import { LineItemRow } from "@/components/estimate/line-item-row";
import { OverrideModal } from "@/components/estimate/override-modal";
import { ProfitabilityPanel } from "@/components/estimate/profitability-panel";
import { SaveAsTemplateButton } from "@/components/estimate/save-as-template-button";
import { computeEstimateProfitability } from "@/lib/estimates/compute-estimate-profitability";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { computeLineTotals } from "@/lib/engines/line-item-calculator";
import { buildLineFromActivity } from "@/lib/estimates/mappers";
import { createClient } from "@/lib/supabase/client";
import type { Activity, EstimateItemRow, EstimateRow, Organization } from "@/lib/types/database";

type EstimateEditorProps = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  activities: Activity[];
  organization: Organization;
};

export function EstimateEditor({
  estimate: initialEstimate,
  items: initialItems,
  activities,
  organization,
}: EstimateEditorProps) {
  const [estimateMeta, setEstimateMeta] = useState(initialEstimate);
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setEstimateMeta(initialEstimate);
  }, [initialEstimate]);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);
  const [selectedActivityId, setSelectedActivityId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [priceOverride, setPriceOverride] = useState<number | null>(
    estimateMeta.final_price_override != null
      ? Number(estimateMeta.final_price_override)
      : null,
  );
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const estimateForCalc = useMemo(
    () => ({ ...estimateMeta, final_price_override: priceOverride }),
    [estimateMeta, priceOverride],
  );

  const profitability = useMemo(
    () => computeEstimateProfitability(estimateForCalc, items),
    [estimateForCalc, items],
  );

  const breakdown = profitability.breakdown;

  const calculatedFinalPrice = useMemo(() => {
    const result = computeEstimateProfitability(
      { ...estimateMeta, final_price_override: null },
      items,
    );
    return result.finalPrice;
  }, [estimateMeta, items]);

  async function handleAddLine() {
    setError(null);
    const activity = activities.find((a) => a.id === selectedActivityId);
    if (!activity) {
      setError("Selecione uma atividade.");
      return;
    }

    const qty = Number(quantity) || 1;
    setPending(true);

    const insertRow = buildLineFromActivity(
      activity,
      estimateMeta.id,
      qty,
      items.length,
    );

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("estimate_items")
      .insert(insertRow)
      .select()
      .maybeSingle();

    setPending(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    if (!data) {
      setError("Nao foi possivel adicionar a linha.");
      return;
    }

    setItems((prev) => [...prev, data]);
    setSelectedActivityId("");
    setQuantity("1");
  }

  async function handleDeleteLine(itemId: string) {
    if (!confirm("Remover esta linha?")) return;

    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("estimate_items")
      .delete()
      .eq("id", itemId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setItems((prev) => prev.filter((i) => i.id !== itemId));
  }

  async function handleUpdateQuantity(item: EstimateItemRow, newQty: number) {
    if (newQty <= 0) return;

    const activity = activities.find((a) => a.id === item.activity_id);
    const laborHours = activity
      ? Number(activity.default_labor_hours) * newQty
      : Number(item.labor_hours);
    const materialCost = activity
      ? Number(activity.default_material_cost) * newQty
      : Number(item.material_cost);
    const equipmentCost = activity
      ? Number(activity.default_equipment_cost) * newQty
      : Number(item.equipment_cost);

    const { unitTotal, lineTotal } = computeLineTotals({
      quantity: newQty,
      laborHours,
      laborRate: Number(item.labor_rate),
      materialCost,
      equipmentCost,
      supplierCost: Number(item.supplier_cost),
      transportCost: Number(item.transport_cost),
      subcontractorCost: Number(item.subcontractor_cost),
      manualOverride: item.manual_override,
      overrideValue: item.override_value,
    });

    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("estimate_items")
      .update({
        quantity: newQty,
        labor_hours: laborHours,
        material_cost: materialCost,
        equipment_cost: equipmentCost,
        unit_total: unitTotal,
        line_total: lineTotal,
      })
      .eq("id", item.id)
      .select()
      .maybeSingle();

    if (updateError) {
      setError(updateError.message);
      return;
    }

    if (data) {
      setItems((prev) => prev.map((row) => (row.id === item.id ? data : row)));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{estimateMeta.code}</p>
          <h2 className="text-lg font-semibold">{estimateMeta.name}</h2>
          {estimateMeta.client_name ? (
            <p className="text-sm text-muted-foreground">Cliente: {estimateMeta.client_name}</p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-2">
          <EstimateWorkflow estimate={estimateMeta} onEstimateChange={setEstimateMeta} />
          <div className="flex flex-wrap justify-end gap-2">
          <SaveAsTemplateButton
            orgId={organization.id}
            estimateId={estimateMeta.id}
            estimateName={estimateMeta.name}
            items={items}
          />
          <Button asChild variant="outline" size="sm">
            <Link href={`/estimates/${estimateMeta.id}/internal`}>PDF interno</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/estimates/${estimateMeta.id}/proposal`}>Proposta</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/estimates">Lista</Link>
          </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-lg border p-4">
          <h3 className="mb-3 text-sm font-semibold">Adicionar linha</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="activity">Atividade</Label>
              <select
                id="activity"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                value={selectedActivityId}
                onChange={(e) => setSelectedActivityId(e.target.value)}
              >
                <option value="">Selecionar...</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qty">Quantidade</Label>
              <Input
                id="qty"
                type="number"
                min="0.0001"
                step="0.01"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>
          <Button type="button" size="sm" className="mt-3" onClick={handleAddLine} disabled={pending}>
            <Plus className="h-4 w-4" />
            Adicionar
          </Button>
        </div>

        <div className="space-y-4">
          {profitability.hasLines ? (
            <ProfitabilityPanel
              metrics={profitability.metrics}
              threshold={profitability.threshold}
              finalPrice={profitability.finalPrice}
              currency={organization.currency}
            />
          ) : null}
          {profitability.hasLines ? (
            <CostPredictionPanel
              estimate={estimateForCalc}
              items={items}
              currency={organization.currency}
            />
          ) : null}
          <CostSummaryPanel
            breakdown={breakdown}
            overheadPct={Number(estimateMeta.overhead_pct)}
            marginPct={Number(estimateMeta.margin_pct)}
            finalPriceOverride={priceOverride}
            currency={organization.currency}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setOverrideOpen(true)}
          >
            <Lock className="mr-1 h-3.5 w-3.5" />
            {priceOverride != null ? "Editar preco manual" : "Definir preco manual"}
          </Button>
        </div>
      </div>

      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      ) : null}

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sem linhas. Adicione atividades do catalogo.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-3 py-2">Atividade</th>
                <th className="px-3 py-2 text-right">Qtd</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <LineItemRow
                  key={item.id}
                  item={item}
                  activity={activities.find((a) => a.id === item.activity_id)}
                  currency={organization.currency}
                  onUpdateQuantity={handleUpdateQuantity}
                  onDelete={handleDeleteLine}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OverrideModal
        open={overrideOpen}
        onClose={() => setOverrideOpen(false)}
        estimateId={estimateMeta.id}
        calculatedPrice={calculatedFinalPrice}
        currentOverride={priceOverride}
        currency={organization.currency}
        onSaved={(override) => {
          setPriceOverride(override);
        }}
      />
    </div>
  );
}
