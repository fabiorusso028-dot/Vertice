/** PDF servidor — use impressao do browser na rota da proposta. */

export async function generateClientProposalPdf(proposalId: string): Promise<string> {
  void proposalId;
  throw new Error(
    "PDF automatico no servidor nao esta disponivel. Abra a proposta e use Imprimir (Ctrl+P) ou o link publico /p/[token].",
  );
}
