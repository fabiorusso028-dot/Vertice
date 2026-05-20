"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  Building2,
  ClipboardList,
  FileStack,
  FileText,
  History,
  LayoutDashboard,
  Plug,
  Settings,
  Wrench,
} from "lucide-react";

import { OrgSwitcher } from "@/components/layout/org-switcher";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/estimates", label: "Orçamentos", icon: ClipboardList },
  { href: "/templates", label: "Modelos", icon: FileStack },
  { href: "/audit", label: "Historico", icon: History },
  {
    href: "/databases/activities",
    label: "Atividades",
    icon: Wrench,
    match: "/databases/activities",
  },
  {
    href: "/databases/materials",
    label: "Materiais",
    icon: Boxes,
    match: "/databases/materials",
  },
  { href: "/admin/organizations", label: "Empresas", icon: Building2 },
  { href: "/settings/integrations", label: "Integracoes", icon: Plug },
  { href: "/settings", label: "Definições", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-col border-r bg-card">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <FileText className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold tracking-tight">Vértice</span>
      </div>

      <OrgSwitcher />

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ href, label, icon: Icon, match }) => {
          const active = match
            ? pathname.startsWith(match)
            : href === "/"
              ? pathname === "/"
              : pathname.startsWith(href);

          const disablePrefetch = href === "/estimates";

          return (
            <Link
              key={href}
              href={href}
              prefetch={disablePrefetch ? false : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3 text-xs text-muted-foreground">Fase 4 — Multi-empresa</div>
    </aside>
  );
}
