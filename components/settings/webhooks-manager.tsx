"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Webhook } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";

type WebhookRow = {
  id: string;
  name: string;
  target_url: string;
  events: string[];
  is_enabled: boolean;
  created_at: string;
};

export function WebhooksManager() {
  const [hooks, setHooks] = useState<WebhookRow[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("org_id, active_org_id")
      .maybeSingle();

    const orgId = profile?.active_org_id ?? profile?.org_id;
    if (!orgId) {
      setLoading(false);
      setError("Organizacao em falta.");
      return;
    }

    const { data, error: loadError } = await supabase
      .from("org_webhooks")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    setLoading(false);

    if (loadError) {
      setError(formatLoadErrorMessage(loadError.message));
      return;
    }

    setHooks((data ?? []) as WebhookRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const { data: profile } = await supabase.from("profiles").select("org_id, active_org_id").maybeSingle();
    const orgId = profile?.active_org_id ?? profile?.org_id;

    if (!orgId) {
      setPending(false);
      setError("Organizacao em falta.");
      return;
    }

    const { error: insertError } = await supabase.from("org_webhooks").insert({
      org_id: orgId,
      name: name.trim(),
      target_url: url.trim(),
      events: ["estimate.published"],
    });

    setPending(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setName("");
    setUrl("");
    setSuccess("Webhook criado.");
    await load();
  }

  async function handleDelete(id: string) {
    setPending(true);
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("org_webhooks").delete().eq("id", id);
    setPending(false);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    await load();
  }

  async function handleToggle(id: string, enabled: boolean) {
    const supabase = createClient();
    await supabase.from("org_webhooks").update({ is_enabled: enabled }).eq("id", id);
    await load();
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Notificacao HTTP quando um orcamento e publicado (evento{" "}
        <code className="rounded bg-muted px-1">estimate.published</code>).
      </p>

      <form onSubmit={handleCreate} className="space-y-3 rounded-md border p-3">
        <div className="space-y-2">
          <Label htmlFor="whName">Nome</Label>
          <Input
            id="whName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Zapier"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="whUrl">URL</Label>
          <Input
            id="whUrl"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            required
          />
        </div>
        <Button type="submit" size="sm" disabled={pending}>
          <Plus className="h-4 w-4" />
          Adicionar webhook
        </Button>
      </form>

      {loading ? (
        <p className="text-sm text-muted-foreground">A carregar...</p>
      ) : hooks.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum webhook configurado.</p>
      ) : (
        <ul className="space-y-2">
          {hooks.map((hook) => (
            <li key={hook.id} className="flex items-start justify-between gap-2 rounded-md border p-3 text-sm">
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-medium">
                  <Webhook className="h-3.5 w-3.5" />
                  {hook.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{hook.target_url}</p>
                <label className="mt-2 flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={hook.is_enabled}
                    onChange={(e) => void handleToggle(hook.id, e.target.checked)}
                  />
                  Ativo
                </label>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => void handleDelete(hook.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {success ? <p className="text-sm text-primary">{success}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
