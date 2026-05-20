"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

type AiProposalAssistProps = {
  estimateId: string;
  onScope: (text: string) => void;
  onExclusions: (text: string) => void;
};

export function AiProposalAssist({ estimateId, onScope, onExclusions }: AiProposalAssistProps) {
  const [pending, setPending] = useState<"scope" | "exclusions" | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(field: "scope" | "exclusions") {
    setPending(field);
    setError(null);
    setHint(null);

    try {
      const response = await fetch("/api/ai/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estimateId, field }),
      });

      const data = (await response.json()) as {
        text?: string;
        source?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Erro ao gerar texto.");
        return;
      }

      if (!data.text) {
        setError("Resposta vazia.");
        return;
      }

      if (field === "scope") {
        onScope(data.text);
      } else {
        onExclusions(data.text);
      }

      setHint(
        data.source === "ai"
          ? "Texto gerado com IA."
          : "Sugestao automatica (configure OPENAI_API_KEY para IA completa).",
      );
    } catch {
      setError("Nao foi possivel contactar o servidor.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-2 rounded-md border border-dashed p-3">
      <p className="text-xs font-medium text-muted-foreground">Assistente de texto</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending !== null}
          onClick={() => run("scope")}
        >
          <Sparkles className="mr-1 h-3.5 w-3.5" />
          {pending === "scope" ? "A gerar..." : "Gerar ambito"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending !== null}
          onClick={() => run("exclusions")}
        >
          <Sparkles className="mr-1 h-3.5 w-3.5" />
          {pending === "exclusions" ? "A gerar..." : "Gerar exclusoes"}
        </Button>
      </div>
      {hint ? <p className="text-xs text-primary">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
