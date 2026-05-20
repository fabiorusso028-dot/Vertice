import Link from "next/link";
import { ArrowRight, Boxes, Building2, ClipboardList, Plug, Settings, Share2, Wrench } from "lucide-react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/get-session";

const steps = [
  {
    title: "1. Definicoes da organizacao",
    description: "Nome, moeda, overhead e margem padrao para novos orcamentos.",
    href: "/settings",
    icon: Settings,
  },
  {
    title: "2. Catalogo de atividades",
    description: "Atividades com custos predefinidos para montar orcamentos rapidamente.",
    href: "/databases/activities",
    icon: Wrench,
  },
  {
    title: "3. Materiais (opcional)",
    description: "Materiais e precos se usar custos de fornecimento.",
    href: "/databases/materials",
    icon: Boxes,
  },
  {
    title: "4. Primeiro orcamento",
    description: "Crie um orcamento, linhas, proposta comercial e impressao.",
    href: "/estimates/new",
    icon: ClipboardList,
  },
  {
    title: "5. Partilhar com o cliente",
    description: "Na proposta, gere o link publico read-only (/p/...). Requer migracao 007.",
    href: "/estimates",
    icon: Share2,
  },
  {
    title: "6. Multi-empresa (opcional)",
    description: "Crie ou troque de empresa na sidebar ou em Empresas. Migracoes 008 e 009.",
    href: "/admin/organizations",
    icon: Building2,
  },
  {
    title: "7. Integracoes API (opcional)",
    description: "Chaves API, export REST e webhooks ao publicar. Migracao 010.",
    href: "/settings/integrations",
    icon: Plug,
  },
];

export default async function OnboardingPage() {
  const session = (await getSessionContext())!;

  return (
    <>
      <DashboardHeader
        title="Guia de arranque"
        description="Configure o Vertice em poucos passos"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bem-vindo</CardTitle>
            <CardDescription>
              Fluxo recomendado: catalogo → orcamento → proposta → impressao ou link publico.
              Migracoes SQL: ver README ou supabase/MIGRATIONS.md.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/">
                Ir para o dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/estimates">Ver orcamentos</Link>
            </Button>
          </CardContent>
        </Card>

        <ul className="grid gap-4 md:grid-cols-2">
          {steps.map(({ title, description, href, icon: Icon }) => (
            <li key={href + title}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-5 w-5 text-primary" />
                    {title}
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" size="sm">
                    <Link href={href}>Abrir</Link>
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
