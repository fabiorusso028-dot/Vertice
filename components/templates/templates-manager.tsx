"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Archive, Copy, FileStack } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { setEstimateBanner } from "@/lib/constants/session-banners";
import { sanitizeTemplateItems } from "@/lib/templates/sanitize-template-items";
import type { Organization } from "@/lib/types/database";
import type { TemplateItemSnapshot, TemplateRow } from "@/lib/types/phase3";

type TemplatesManagerProps = {
  organization: Organization;
  userId: string;
  templates: TemplateRow[];
  onRefresh?: () => void | Promise<void>;
};

function nextEstimateCode(existingCount: number) {
  const year = new Date().getFullYear();
  return `ORC-${year}-${String(existingCount + 1).padStart(4, "0")}`;
}

export function TemplatesManager({
  organization,
  userId,
  templates: initial,
  onRefresh,
}: TemplatesManagerProps) {
  const router = useRouter();
  const [templates, setTemplates] = useState(initial);

  useEffect(() => {
    setTemplates(initial);
  }, [initial]);
  const [showArchived, setShowArchived] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const visible = showArchived ? templates : templates.filter((t) => !t.is_archived);

  async function reload() {
    if (onRefresh) {
      await onRefresh();
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("templates")
      .select("*")
      .eq("org_id", organization.id)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    if (data) {
      setTemplates(
        data.map((row) => ({
          ...row,
          items: (row.items as TemplateItemSnapshot[]) ?? [],
        })) as TemplateRow[],
      );
    }
  }

  async function createFromTemplate(template: TemplateRow) {
    setPendingId(template.id);
    setError(null);

    const supabase = createClient();
    const { count } = await supabase
      .from("estimates")
      .select("*", { count: "exact", head: true })
      .eq("org_id", organization.id);

    const { data: estimate, error: estimateError } = await supabase
      .from("estimates")
      .insert({
        org_id: organization.id,
        code: nextEstimateCode(count ?? 0),
        name: `${template.name} (copia)`,
        status: "draft",
        overhead_pct: organization.default_overhead_pct,
        margin_pct: organization.default_margin_pct,
        created_by: userId,
      })
      .select()
      .maybeSingle();

    if (estimateError || !estimate) {
      setError(estimateError?.message ?? "Nao foi possivel criar o orcamento.");
      setPendingId(null);
      return;
    }

    if (template.items.length > 0) {
      const { data: activities } = await supabase
        .from("activities")
        .select("id")
        .eq("org_id", organization.id);

      const validIds = new Set((activities ?? []).map((row) => row.id));
      const { items: safeItems, removedActivityLinks } = sanitizeTemplateItems(
        template.items,
        validIds,
      );

      const rows = safeItems.map((item, index) => ({
        ...item,
        estimate_id: estimate.id,
        sort_order: item.sort_order ?? index,
      }));

      const { error: itemsError } = await supabase.from("estimate_items").insert(rows);
      if (itemsError) {
        setError(itemsError.message);
        setPendingId(null);
        return;
      }

      if (removedActivityLinks > 0) {
        setEstimateBanner(
          `${removedActivityLinks} linha(s) do modelo tinham atividades que ja nao existem — a ligacao foi removida. Revise as linhas abaixo.`,
        );
      }
    }

    setPendingId(null);
    router.push(`/estimates/${estimate.id}`);
    router.refresh();
  }

  async function toggleArchive(template: TemplateRow) {
    setPendingId(template.id);
    const supabase = createClient();
    await supabase
      .from("templates")
      .update({ is_archived: !template.is_archived })
      .eq("id", template.id);
    setPendingId(null);
    await reload();
  }

  async function createEmptyTemplate(event: React.FormEvent) {
    event.preventDefault();
    if (!newName.trim()) return;

    setCreating(true);
    setError(null);

    const supabase = createClient();
    const { error: insertError } = await supabase.from("templates").insert({
      org_id: organization.id,
      name: newName.trim(),
      items: [],
    });

    setCreating(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setNewName("");
    await reload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createEmptyTemplate} className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
        <div className="min-w-[200px] flex-1 space-y-2">
          <Label htmlFor="newTemplate">Novo modelo vazio</Label>
          <Input
            id="newTemplate"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ex.: Remodelacao tipica"
          />
        </div>
        <Button type="submit" disabled={creating}>
          {creating ? "A criar..." : "Criar modelo"}
        </Button>
      </form>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {visible.length} modelo(s)
          {!showArchived ? " ativos" : " (inclui arquivados)"}
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setShowArchived((v) => !v)}>
          {showArchived ? "Ocultar arquivados" : "Mostrar arquivados"}
        </Button>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Sem modelos. Guarde um orcamento como modelo no editor ou crie um modelo vazio acima.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Linhas</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((template) => (
                <tr key={template.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{template.name}</td>
                  <td className="px-4 py-3 tabular-nums">{template.items.length}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {template.is_archived ? "Arquivado" : "Ativo"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={pendingId === template.id}
                        onClick={() => createFromTemplate(template)}
                      >
                        <Copy className="mr-1 h-3.5 w-3.5" />
                        {pendingId === template.id ? "A criar..." : "Usar modelo"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pendingId === template.id}
                        onClick={() => toggleArchive(template)}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        <FileStack className="mr-1 inline h-3.5 w-3.5" />
        Tambem pode guardar modelos a partir de um{" "}
        <Link href="/estimates" className="text-primary hover:underline">
          orcamento aberto
        </Link>
        .
      </p>
    </div>
  );
}
