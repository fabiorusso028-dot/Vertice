"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus } from "lucide-react";

import { orgRoleLabels } from "@/lib/auth/active-org";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";

type OrgMemberRow = {
  user_id: string;
  role: string;
  created_at: string;
  full_name: string | null;
  email: string;
};

type OrgMembersPanelProps = {
  orgId: string;
  canManage: boolean;
};

export function OrgMembersPanel({ orgId, canManage }: OrgMembersPanelProps) {
  const [members, setMembers] = useState<OrgMemberRow[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("list_org_members", {
      p_org_id: orgId,
    });

    setLoading(false);

    if (rpcError) {
      setError(
        rpcError.message.includes("list_org_members")
          ? "Execute supabase/migrations/011_org_member_invites.sql no Supabase."
          : formatLoadErrorMessage(rpcError.message),
      );
      return;
    }

    setMembers(Array.isArray(data) ? (data as OrgMemberRow[]) : []);
  }, [orgId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleInvite(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError("Indique o email do utilizador.");
      return;
    }

    setPending(true);
    const supabase = createClient();
    const { error: inviteError } = await supabase.rpc("invite_org_member", {
      p_org_id: orgId,
      p_email: email.trim(),
      p_role: role,
    });
    setPending(false);

    if (inviteError) {
      setError(formatLoadErrorMessage(inviteError.message));
      return;
    }

    setEmail("");
    setSuccess("Membro adicionado a empresa.");
    void load();
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar membros...</p>;
  }

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <h2 className="text-sm font-semibold">Membros da empresa</h2>
      <p className="text-xs text-muted-foreground">
        Convide utilizadores que ja tenham conta no Vertice (mesmo email de registo).
      </p>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {success ? <p className="text-sm text-primary">{success}</p> : null}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left">
              <th className="px-3 py-2 font-medium">Nome</th>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Funcao</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-muted-foreground">
                  Nenhum membro listado.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.user_id} className="border-b last:border-0">
                  <td className="px-3 py-2">{m.full_name ?? "\u2014"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{m.email}</td>
                  <td className="px-3 py-2">{orgRoleLabels[m.role] ?? m.role}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {canManage ? (
        <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="inviteEmail">Email do utilizador</Label>
            <Input
              id="inviteEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colega@empresa.pt"
              disabled={pending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="inviteRole">Funcao</Label>
            <select
              id="inviteRole"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={pending}
            >
              <option value="member">Membro</option>
              <option value="admin">Administrador</option>
              <option value="owner">Proprietario</option>
            </select>
          </div>
          <Button type="submit" disabled={pending} className="sm:mb-0">
            <UserPlus className="h-4 w-4" />
            {pending ? "A convidar..." : "Convidar"}
          </Button>
        </form>
      ) : (
        <p className="text-xs text-muted-foreground">
          Apenas proprietario ou administrador pode convidar novos membros.
        </p>
      )}
    </section>
  );
}
