import Link from "next/link";

import type { AuditLogRow } from "@/lib/types/phase3";

const actionLabels: Record<string, string> = {
  insert: "Criado",
  update: "Atualizado",
  delete: "Removido",
};

type AuditLogTableProps = {
  entries: AuditLogRow[];
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

function summary(entry: AuditLogRow): string {
  const data = entry.new_data ?? entry.old_data;
  if (!data) return entry.record_id.slice(0, 8);
  const code = typeof data.code === "string" ? data.code : null;
  const name = typeof data.name === "string" ? data.name : null;
  if (code && name) return `${code} — ${name}`;
  if (name) return name;
  return entry.record_id.slice(0, 8);
}

export function AuditLogTable({ entries }: AuditLogTableProps) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Sem registos. Altere o estado ou publique uma versao num orcamento e clique em Atualizar.
        Requer migracoes 005 e 006 no Supabase.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3">Quando</th>
            <th className="px-4 py-3">Acao</th>
            <th className="px-4 py-3">Registo</th>
            <th className="px-4 py-3 text-right">Detalhe</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-b last:border-0">
              <td className="px-4 py-3 text-muted-foreground">{formatWhen(entry.created_at)}</td>
              <td className="px-4 py-3">{actionLabels[entry.action] ?? entry.action}</td>
              <td className="px-4 py-3">{summary(entry)}</td>
              <td className="px-4 py-3 text-right">
                {entry.table_name === "estimates" ? (
                  <Link
                    href={`/estimates/${entry.record_id}`}
                    className="text-primary hover:underline"
                  >
                    Abrir
                  </Link>
                ) : (
                  <span className="text-muted-foreground">{"\u2014"}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
