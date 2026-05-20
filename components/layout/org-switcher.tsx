"use client";

import { useRouter } from "next/navigation";
import { Building2, ChevronDown } from "lucide-react";
import { useState } from "react";

import { orgRoleLabels } from "@/lib/auth/active-org";
import { useOrgMemberships } from "@/lib/auth/use-org-memberships";
import { cn } from "@/lib/utils";

export function OrgSwitcher() {
  const router = useRouter();
  const { memberships, activeOrgId, loading, error, warning, switchOrg } = useOrgMemberships();
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);

  if (loading) {
    return (
      <p className="border-b px-3 py-2 text-xs text-muted-foreground">A carregar empresa...</p>
    );
  }

  if (error) {
    return (
      <div className="border-b px-3 py-2 text-xs text-destructive">
        <p>{error}</p>
        <p className="mt-1 text-muted-foreground">Se ja executou o SQL, aguarde 1 min e recarregue (Ctrl+Shift+R).</p>
      </div>
    );
  }

  if (memberships.length === 0) {
    return null;
  }

  const active =
    memberships.find((m) => m.org_id === activeOrgId) ?? memberships[0] ?? null;
  const activeName = active?.organizations?.name ?? "Empresa";

  async function handleSelect(orgId: string) {
    if (orgId === activeOrgId || pending) {
      setOpen(false);
      return;
    }

    setPending(true);
    try {
      await switchOrg(orgId);
      router.refresh();
    } catch {
      setPending(false);
      setOpen(false);
    }
  }

  if (memberships.length === 1) {
    return (
      <div className="border-b px-3 py-2">
        {warning ? <p className="mb-1 text-xs text-amber-600 dark:text-amber-400">{warning}</p> : null}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-medium text-foreground">{activeName}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative border-b px-3 py-2">
      <button
        type="button"
        disabled={pending}
        className="flex w-full items-center justify-between gap-2 rounded-md px-1 py-1 text-left text-sm hover:bg-accent"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Building2 className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate font-medium">{activeName}</span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition", open && "rotate-180")} />
      </button>

      {open ? (
        <ul className="absolute left-2 right-2 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-md border bg-popover py-1 shadow-md">
          {memberships.map((m) => {
            const name = m.organizations?.name ?? "Organizacao";
            const isActive = m.org_id === activeOrgId;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  disabled={pending}
                  className={cn(
                    "w-full px-3 py-2 text-left text-sm hover:bg-accent",
                    isActive && "bg-primary/10 font-medium",
                  )}
                  onClick={() => void handleSelect(m.org_id)}
                >
                  <span className="block truncate">{name}</span>
                  <span className="text-xs text-muted-foreground">
                    {orgRoleLabels[m.role] ?? m.role}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
