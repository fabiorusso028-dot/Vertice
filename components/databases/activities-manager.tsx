"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import {
  archiveActivity,
  createActivity,
  updateActivity,
  type ActivityInput,
} from "@/actions/activity.actions";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Activity } from "@/lib/types/database";

type ActivitiesManagerProps = {
  activities: Activity[];
};

const emptyForm = {
  code: "",
  name: "",
  unit: "",
  category: "",
  defaultLaborHours: "0",
  defaultLaborRate: "0",
  defaultMaterialCost: "0",
  defaultEquipmentCost: "0",
};

function toInput(form: typeof emptyForm): ActivityInput {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    unit: form.unit.trim(),
    category: form.category.trim() || null,
    defaultLaborHours: Number(form.defaultLaborHours) || 0,
    defaultLaborRate: Number(form.defaultLaborRate) || 0,
    defaultMaterialCost: Number(form.defaultMaterialCost) || 0,
    defaultEquipmentCost: Number(form.defaultEquipmentCost) || 0,
  };
}

export function ActivitiesManager({ activities }: ActivitiesManagerProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(activity: Activity) {
    setEditing(activity);
    setForm({
      code: activity.code,
      name: activity.name,
      unit: activity.unit,
      category: activity.category ?? "",
      defaultLaborHours: String(activity.default_labor_hours),
      defaultLaborRate: String(activity.default_labor_rate),
      defaultMaterialCost: String(activity.default_material_cost),
      defaultEquipmentCost: String(activity.default_equipment_cost),
    });
    setError(null);
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditing(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const input = toInput(form);
    if (!input.code || !input.name || !input.unit) {
      setError("Codigo, nome e unidade sao obrigatorios.");
      setPending(false);
      return;
    }

    const result = editing
      ? await updateActivity(editing.id, input)
      : await createActivity(input);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    closeDialog();
    router.refresh();
  }

  async function handleArchive(activity: Activity) {
    if (!confirm(`Arquivar a atividade "${activity.name}"?`)) return;

    const result = await archiveActivity(activity.id);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nova atividade
        </Button>
      </div>

      {activities.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Nenhuma atividade. Clique em Nova atividade para adicionar.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium">Codigo</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Unidade</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium text-right">M.O. (h)</th>
                <th className="px-4 py-3 font-medium text-right">Taxa/h</th>
                <th className="px-4 py-3 font-medium text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((activity) => (
                <tr key={activity.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{activity.code}</td>
                  <td className="px-4 py-3">{activity.name}</td>
                  <td className="px-4 py-3">{activity.unit}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {activity.category ?? "\u2014"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {activity.default_labor_hours}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {activity.default_labor_rate.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(activity)}
                        aria-label="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleArchive(activity)}
                        aria-label="Arquivar"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormDialog
        open={dialogOpen}
        onClose={closeDialog}
        title={editing ? "Editar atividade" : "Nova atividade"}
        description="Custos padrao para linhas de orcamento (Fase 2)."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Codigo" id="code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} />
            <FormField
              label="Unidade"
              id="unit"
              value={form.unit}
              onChange={(v) => setForm({ ...form, unit: v })}
              placeholder="m2, m3, un..."
            />
          </div>
          <FormField label="Nome" id="name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <FormField
            label="Categoria"
            id="category"
            value={form.category}
            onChange={(v) => setForm({ ...form, category: v })}
            required={false}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Horas mao-de-obra"
              id="laborHours"
              type="number"
              step="0.0001"
              value={form.defaultLaborHours}
              onChange={(v) => setForm({ ...form, defaultLaborHours: v })}
            />
            <FormField
              label="Taxa / hora"
              id="laborRate"
              type="number"
              step="0.01"
              value={form.defaultLaborRate}
              onChange={(v) => setForm({ ...form, defaultLaborRate: v })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Custo material"
              id="materialCost"
              type="number"
              step="0.01"
              value={form.defaultMaterialCost}
              onChange={(v) => setForm({ ...form, defaultMaterialCost: v })}
            />
            <FormField
              label="Custo equipamento"
              id="equipmentCost"
              type="number"
              step="0.01"
              value={form.defaultEquipmentCost}
              onChange={(v) => setForm({ ...form, defaultEquipmentCost: v })}
            />
          </div>

          {error ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={closeDialog} disabled={pending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "A guardar..." : editing ? "Guardar" : "Criar"}
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  );
}

function FormField({
  label,
  id,
  value,
  onChange,
  type = "text",
  step,
  placeholder,
  required = true,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  step?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        step={step}
        placeholder={placeholder}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
