"use client";

import { ApiKeysManager } from "@/components/settings/api-keys-manager";
import { WebhookEventsPanel } from "@/components/settings/webhook-events-panel";
import { WebhooksManager } from "@/components/settings/webhooks-manager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isOrgManager } from "@/lib/auth/org-permissions";
import { useOrgMemberships } from "@/lib/auth/use-org-memberships";

export function IntegrationsSection() {
  const { memberships, activeOrgId, isPlatformAdmin, loading } = useOrgMemberships();

  const activeMembership = memberships.find((m) => m.org_id === activeOrgId);
  const canManage = isOrgManager(activeMembership?.role, isPlatformAdmin);

  if (loading) {
    return <p className="text-sm text-muted-foreground">A carregar integracoes...</p>;
  }

  if (!canManage) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Integracoes</CardTitle>
          <CardDescription>
            Apenas administradores da empresa podem gerir chaves API e webhooks. Contacte um
            administrador se precisar de acesso.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Chaves API</CardTitle>
          <CardDescription>
            Exporte orcamentos para ERP, BI ou automacoes. A chave completa so e mostrada uma vez
            ao criar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ApiKeysManager />
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Webhooks</CardTitle>
          <CardDescription>
            Receba um POST quando publicar uma versao do orcamento (evento estimate.published).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WebhooksManager />
        </CardContent>
      </Card>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Historico de envios</CardTitle>
          <CardDescription>
            Registo dos ultimos webhooks disparados ao publicar versao.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WebhookEventsPanel />
        </CardContent>
      </Card>
    </>
  );
}
