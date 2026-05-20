# Migracoes Supabase (ordem obrigatoria)

Execute cada ficheiro no **SQL Editor** do projeto Supabase, **por ordem numerica**, uma vez.

| # | Ficheiro | Conteudo |
|---|----------|----------|
| 001 | `001_initial_schema.sql` | Organizacoes, perfis, atividades, materiais, RLS |
| 002 | `002_patch_missing_schema.sql` | Correcoes de schema inicial |
| 003 | `003_org_update_policy.sql` | Politica de atualizacao da organizacao |
| 004 | `004_estimates_schema.sql` | Orcamentos, linhas, propostas |
| 005 | `005_phase3_templates_audit.sql` | Modelos, audit log, workflow |
| 006 | `006_phase3_audit_fix.sql` | Trigger de audit |
| 007 | `007_proposal_public_portal.sql` | `share_token`, RPC `get_public_proposal` |
| 008 | `008_multi_org.sql` | Multi-empresa, `org_memberships`, RPCs |
| 009 | `009_multi_org_fix.sql` | Grants e patch pos-008 (**sempre apos 008**) |
| 010 | `010_api_integrations.sql` | Chaves API, webhooks, export REST |
| 011 | `011_org_member_invites.sql` | Convidar membros por email, listar membros |
| 012 | `012_security_hardening.sql` | `current_org_id` com membership; API keys SELECT so admin |
| 013 | `013_webhook_events.sql` | Log de webhooks, RPC dispatch, entrega com estado |

## Erros comuns

- **Tabela `estimates` nao existe** → falta 004.
- **Selector de empresa / org_memberships** → 008 + 009.
- **Portal `/p/[token]`** → 007.
- **Integracoes / org_api_keys** → 010 (+ **012** para restringir leitura de chaves a admins).
- **templates / audit_log** → 005 + 006.

## Verificar

Depois de aplicar, em **Table Editor** deve ver tabelas como `estimates`, `org_memberships`, `org_api_keys` (apos 010).

### Apos 013 (webhooks)

- Publicar versao de orcamento mostra resumo `Webhooks: X/Y entregues`.
- Admins podem consultar `webhook_events` no Table Editor (historico de entregas).
- RPC `list_webhooks_for_dispatch` permite envio a membros nao-admin (sem SELECT direto em `org_webhooks`).

### Apos 012 (seguranca)

- **SQL:** `select public.current_org_id();` com sessao autenticada devolve a org ativa (ou null se membership invalida).
- **App membro:** Definicoes → Integracoes mostra mensagem sem chaves/webhooks.
- **App admin:** Integracoes lista e cria chaves API normalmente.
