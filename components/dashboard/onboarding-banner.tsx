import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

type OnboardingBannerProps = {
  activityCount: number;
  estimateCount: number;
};

export function OnboardingBanner({ activityCount, estimateCount }: OnboardingBannerProps) {
  if (activityCount > 0 && estimateCount > 0) {
    return null;
  }

  return (
    <div className="mb-4 rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-primary" />
            Bem-vindo ao Vertice
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {activityCount === 0
              ? "Comece por criar atividades no catalogo."
              : "Crie o seu primeiro orcamento para usar propostas e pipeline."}
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/onboarding">
            Guia de arranque
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
