"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import { parseDbError } from "@/lib/supabase/parse-db-error";

type WebhookEventRow = {
  id: string;
  event_type: string;
  status: string;
  attempts: number;
  last_error: string | null;
  delivered_at: string | null;
  created_at: string;
  estimate_id: string | null;
};

const statusLabels: Record<string, string> = {
  pending: "Pendente",
  delivered: "Entregue",
  failed: "Falhou",
};

export function WebhookEventsPanel() {
  const [events, setEvents] = useState<WebhookEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("webhook_events")
      .select(
        "id, event_type, status, attempts, last_error, delivered_at, created_at, estimate_id",
      )
      .order("created_at", { ascending: false })
      .limit(25);

    setLoading(false);

    if (loadError) {
      const parsed = parseDbError(loadError.message);
      setError(parsed.isMissingTable ? parsed.hint : formatLoadErrorMessage(loadError.message));
      return;
    }

    setEvents((data as WebhookEventRow[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Ultimos envios apos publicar versao (migracao 013).
        </p>
        <Button type="button" size="sm" variant="outline" disabled={loading} onClick={() => void load()}>
          <RefreshCw className="mr-1 size-3.5" />
          Atualizar
        </Button>
      </div>

      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">A carregar historico...</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Ainda sem eventos. Publique uma versao de orcamento com um webhook ativo.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-3 py-2 font-medium">Data</th>
                <th className="px-3 py-2 font-medium">Evento</th>
                <th className="px-3 py-2 font-medium">Estado</th>
                <th className="px-3 py-2 font-medium">Orcamento</th>
                <th className="px-3 py-2 font-medium">Detalhe</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-t">
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {new Date(event.created_at).toLocaleString("pt-PT")}
                  </td>
                  <td className="px-3 py-2">{event.event_type}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        event.status === "delivered"
                          ? "text-green-700 dark:text-green-400"
                          : event.status === "failed"
                            ? "text-destructive"
                            : ""
                      }
                    >
                      {statusLabels[event.status] ?? event.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {event.estimate_id ? `${event.estimate_id.slice(0, 8)}…` : "—"}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {event.last_error ?? (event.delivered_at ? "OK" : "—")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
