"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { EstimatesList } from "@/components/estimate/estimates-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrgId } from "@/lib/auth/use-org-id";

export function EstimatesPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const { orgId, loading, error, refresh } = useOrgId();
  const [listKey, setListKey] = useState(0);

  useEffect(() => {
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (pathname === "/estimates" || pathname.startsWith("/estimates?")) {
      void refresh().then(() => setListKey((k) => k + 1));
    }
  }, [pathname, refresh]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Orcamentos</CardTitle>
          <CardDescription>Gerir orcamentos da organizacao</CardDescription>
        </div>
        <Button asChild size="sm">
          <Link href="/estimates/new">
            <Plus className="h-4 w-4" />
            Novo orcamento
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">A preparar lista...</p>
        ) : error || !orgId ? (
          <p className="text-sm text-destructive">{error ?? "Organizacao em falta."}</p>
        ) : (
          <EstimatesList key={listKey} orgId={orgId} />
        )}
      </CardContent>
    </Card>
  );
}
