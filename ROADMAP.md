# Vértice — roadmap

**MVP fundação (Fases 1–4):** concluído em código. Migrações **001–013** no repositório; **011, 012 e 013** aplicadas no Supabase (ambiente do utilizador).

---

## v1.0 — Fecho MVP (operação)

| # | Item | Notas |
|---|------|--------|
| 1 | Migração **011** no Supabase | [x] Aplicada — convites / `list_org_members` |
| 2 | `npm test` + `npm run build` | CI local / GitHub Actions |
| 3 | Checklist manual | [`docs/MANUAL_VALIDATION.md`](docs/MANUAL_VALIDATION.md) |
| 4 | Deploy Vercel + envs | [`DEPLOY.md`](DEPLOY.md), `NEXT_PUBLIC_SITE_URL`, redirects Supabase |
| 5 | Piloto com 1 org real | Feedback antes de v2 |

---

## v2 — Evolução (não bloqueia v1)

Prioridade sugerida quando houver utilizadores reais:

1. **Clientes** — tabela + UI; ligar `estimates.client_id`
2. **RLS por role** em orçamentos — decisão produto; rascunho `docs/sql-drafts/`
3. **Retry webhooks** — cron/worker para `webhook_events` pending/failed
4. **Server Actions** — migrar mutações do editor por feature ([`docs/ADR-001-data-access.md`](docs/ADR-001-data-access.md))
5. **PDF servidor** — opcional; hoje Imprimir nas rotas
6. **Convites por email** (Resend, etc.) — além do 011 (utilizador já registado)
7. **E2E** Playwright, **codegen** Supabase em CI

---

## v3+ — Enterprise (quando fizer sentido)

Snapshots imutáveis de versões, SSO, filas dedicadas, particionamento audit, rate limit portal público, etc.

---

## Estado vivo

Ver sempre [`SESSION_CHECKPOINT.md`](SESSION_CHECKPOINT.md) para o que ficou pendente na última sessão.
