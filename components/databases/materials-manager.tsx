"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import {
  archiveMaterial,
  createMaterial,
  updateMaterial,
  type MaterialInput,
} from "@/actions/material.actions";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Material } from "@/lib/types/database";

type MaterialsManagerProps = {
  materials: Material[];
};

const emptyForm = {
  code: "",
  name: "",
  unit: "",
  unitPrice: "0",
  transportIncluded: false,
};

function toInput(form: typeof emptyForm): MaterialInput {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    unit: form.unit.trim(),
    unitPrice: Number(form.unitPrice) || 0,
    transportIncluded: form.transportIncluded,
  };
}

export function MaterialsManager({ materials }: MaterialsManagerProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(material: Material) {
    setEditing(material);
    setForm({
      code: material.code,
      name: material.name,
      unit: material.unit,
      unitPrice: String(material.unit_price),
      transportIncluded: material.transport_included,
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
      ? await updateMaterial(editing.id, input)
      : await createMaterial(input);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    closeDialog();
    router.refresh();
  }

  async function handleArchive(material: Material) {
    if (!confirm(`Arquivar o material "${material.name}"?`)) return;

    const result = await archiveMaterial(material.id);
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
          Novo material
        </Button>
      </div>

      {materials.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Nenhum material. Clique em Novo material para adicionar.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium">Codigo</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Unidade</th>
                <th className="px-4 py-3 font-medium text-right">Preco unit.</th>
                <th className="px-4 py-3 font-medium">Transporte</th>
                <th className="px-4 py-3 font-medium text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material) => (
                <tr key={material.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{material.code}</td>
                  <td className="px-4 py-3">{material.name}</td>
                  <td className="px-4 py-3">{material.unit}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {material.unit_price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">{material.transport_included ? "Sim" : "Nao"}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(material)}
                        aria-label="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleArchive(material)}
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
        title={editing ? "Editar material" : "Novo material"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Codigo" id="code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} />
            <FormField label="Unidade" id="unit" value={form.unit} onChange={(v) => setForm({ ...form, unit: v })} />
          </div>
          <FormField label="Nome" id="name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <FormField
            label="Preco unitario"
            id="unitPrice"
            type="number"
            step="0.01"
            value={form.unitPrice}
            onChange={(v) => setForm({ ...form, unitPrice: v })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.transportIncluded}
              onChange={(e) => setForm({ ...form, transportIncluded: e.target.checked })}
              className="h-4 w-4 rounded border"
            />
            Transporte incluido no preco
          </label>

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
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  step?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        step={step}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
