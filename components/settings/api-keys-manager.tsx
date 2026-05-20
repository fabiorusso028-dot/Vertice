"use client";

import { useCallback, useEffect, useState } from "react";
import { Key, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";

type ApiKeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

export function ApiKeysManager() {
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("org_api_keys")
      .select("id, name, key_prefix, created_at, last_used_at, revoked_at")
      .is("revoked_at", null)
      .order("created_at", { ascending: false });

    setLoading(false);

    if (loadError) {
      setError(formatLoadErrorMessage(loadError.message));
      return;
    }

    setKeys(data ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNewKey(null);

    const supabase = createClient();
    const { data, error: createError } = await supabase.rpc("create_org_api_key", {
      p_name: name.trim(),
    });

    setPending(false);

    if (createError) {
      setError(createError.message);
      return;
    }

    const row = data as { key?: string } | null;
    if (row?.key) {
      setNewKey(row.key);
      setName("");
      await load();
    }
  }

  async function handleRevoke(id: string) {
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: revokeError } = await supabase.rpc("revoke_org_api_key", {
      p_key_id: id,
    });

    setPending(false);

    if (revokeError) {
      setError(revokeError.message);
      return;
    }

    await load();
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        REST: <code className="rounded bg-muted px-1">GET {siteUrl}/api/v1/estimates</code> com{" "}
        <code className="rounded bg-muted px-1">Authorization: Bearer vtc_...</code>
      </p>

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2">
        <div className="min-w-[200px] flex-1 space-y-1">
          <Label htmlFor="apiKeyName">Nome da chave</Label>
          <Input
            id="apiKeyName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Integracao ERP"
            disabled={pending}
          />
        </div>
        <Button type="submit" disabled={pending || !name.trim()}>
          <Key className="h-4 w-4" />
          Gerar chave
        </Button>
      </form>

      {newKey ? (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p className="font-medium">Copie agora — nao voltara a ser mostrada:</p>
          <code className="mt-2 block break-all text-xs">{newKey}</code>
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">A carregar chaves...</p>
      ) : keys.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma chave ativa.</p>
      ) : (
        <ul className="space-y-2">
          {keys.map((key) => (
            <li
              key={key.id}
              className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
            >
              <div>
                <p className="font-medium">{key.name}</p>
                <p className="text-xs text-muted-foreground">
                  {key.key_prefix}… · criada{" "}
                  {new Date(key.created_at).toLocaleDateString("pt-PT")}
                  {key.last_used_at
                    ? ` · ultimo uso ${new Date(key.last_used_at).toLocaleDateString("pt-PT")}`
                    : ""}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => void handleRevoke(key.id)}
              >
                <Trash2 className="h-4 w-4" />
                Revogar
              </Button>
            </li>
          ))}
        </ul>
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
