import Link from "next/link";
import { FileText } from "lucide-react";

import { PublicProposalView } from "@/components/proposal/public-proposal-view";

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function PublicProposalPage({ params }: PageProps) {
  const { token } = await params;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4">
          <FileText className="h-5 w-5 text-primary" />
          <span className="font-semibold tracking-tight">Vértice</span>
          <span className="text-sm text-muted-foreground">· Proposta comercial</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <PublicProposalView token={token} />
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <p>Documento partilhado em modo de leitura.</p>
        <Link href="/login" className="mt-1 inline-block text-primary hover:underline">
          Acesso equipa Vértice
        </Link>
      </footer>
    </div>
  );
}
