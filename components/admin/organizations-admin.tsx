"use client";

import { useState } from "react";
import { Building2, Plus } from "lucide-react";

import { OrgMembersPanel } from "@/components/admin/org-members-panel";
import { orgRoleLabels } from "@/lib/auth/active-org";
import { isOrgManager } from "@/lib/auth/org-permissions";
import { useOrgMemberships } from "@/lib/auth/use-org-memberships";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function OrganizationsAdmin() {
  const {
    memberships,
    allOrgs,
    activeOrgId,
    isPlatformAdmin,
    loading,
    error,
    warning,
    switchOrg,
    createOrg,
  } = useOrgMemberships();

  const activeMembership = memberships.find((m) => m.org_id === activeOrgId);
  const canManageMembers = isOrgManager(activeMembership?.role, isPlatformAdmin);

  const [newName, setNewName] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSuccess(null);

    if (!newName.trim()) {
      setFormError("Indique o nome da nova empresa.");
      return;
    }

    setPending(true);
    try {
      await createOrg(newName.trim());
      setNewName("");
      setSuccess("Empresa criada. A trabalhar na nova organizacao.");
      window.location.href = "/";
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao criar empresa.");
    } finally {
      setPending(false);
    }
  }

  async function handleSwitch(orgId: string) {
    if (orgId === activeOrgId) return;
    setPending(true);
    setFormError(null);
    try {
      await switchOrg(orgId);
      window.location.href = "/";
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao mudar de empresa.");
      setPending(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar empresas...</p>;
  }

  if (error) {
    return <p className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">{error}</p>;
  }

  return (
    <div className="space-y-8">
      {warning ? (
        <p className="rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
          {warning}
        </p>
      ) : null}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold">As suas empresas</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {memberships.map((m) => {
            const name = m.organizations?.name ?? "Organizacao";
            const isActive = m.org_id === activeOrgId;
            return (
              <li
                key={m.id}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-lg border p-4",
                  isActive && "border-primary bg-primary/5",
                )}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <p className="font-medium">{name}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {orgRoleLabels[m.role] ?? m.role}
                    {isActive ? " · ativa" : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={isActive ? "secondary" : "outline"}
                  disabled={pending || isActive}
                  onClick={() => void handleSwitch(m.org_id)}
                >
                  {isActive ? "Empresa ativa" : "Trabalhar nesta empresa"}
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      {activeOrgId ? (
        <OrgMembersPanel orgId={activeOrgId} canManage={canManageMembers} />
      ) : null}

      <section className="max-w-lg space-y-4 rounded-lg border p-4">
        <h2 className="text-sm font-semibold">Nova empresa</h2>
        <p className="text-xs text-muted-foreground">
          Crie outra organizacao (ex.: filial ou marca). Fica como proprietario e passa a ser a
          empresa ativa.
        </p>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="orgName">Nome da empresa</Label>
            <Input
              id="orgName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex.: Vertice Norte Lda."
              disabled={pending}
            />
          </div>
          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
          {success ? <p className="text-sm text-primary">{success}</p> : null}
          <Button type="submit" disabled={pending}>
            <Plus className="h-4 w-4" />
            {pending ? "A criar..." : "Criar empresa"}
          </Button>
        </form>
      </section>

      {isPlatformAdmin && allOrgs.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Administracao da plataforma</h2>
          <p className="text-xs text-muted-foreground">
            Conta com permissao de administrador da plataforma — pode abrir qualquer organizacao.
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left">
                  <th className="px-4 py-2 font-medium">Empresa</th>
                  <th className="px-4 py-2 font-medium">Moeda</th>
                  <th className="px-4 py-2 text-right font-medium">Acao</th>
                </tr>
              </thead>
              <tbody>
                {allOrgs.map((org) => (
                  <tr key={org.id} className="border-b last:border-0">
                    <td className="px-4 py-2">{org.name}</td>
                    <td className="px-4 py-2 text-muted-foreground">{org.currency}</td>
                    <td className="px-4 py-2 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pending || org.id === activeOrgId}
                        onClick={() => void handleSwitch(org.id)}
                      >
                        {org.id === activeOrgId ? "Ativa" : "Abrir"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
