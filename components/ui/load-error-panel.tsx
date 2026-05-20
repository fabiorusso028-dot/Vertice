import Link from "next/link";

import { Button } from "@/components/ui/button";

type LoadErrorPanelProps = {
  title: string;
  message: string;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
};

export function LoadErrorPanel({
  title,
  message,
  onRetry,
  backHref = "/estimates",
  backLabel = "Voltar",
}: LoadErrorPanelProps) {
  return (
    <div className="space-y-3 rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
      <p className="font-medium text-foreground">{title}</p>
      <p className="text-destructive">{message}</p>
      <p className="text-xs text-muted-foreground">
        Se o problema continuar, confirme as migracoes SQL no Supabase (ver README) e recarregue com
        Ctrl+Shift+R.
      </p>
      <div className="flex flex-wrap gap-2">
        {onRetry ? (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Tentar novamente
          </Button>
        ) : null}
        <Button asChild variant="ghost" size="sm">
          <Link href={backHref}>{backLabel}</Link>
        </Button>
      </div>
    </div>
  );
}
