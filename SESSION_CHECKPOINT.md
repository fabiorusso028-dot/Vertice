# Vértice — checkpoint de sessão

**Última atualização:** 2026-05-20 (sessão retomada — `npm test` 14 OK, `npm run build` OK)

---

## Estado geral

| Área | Estado |
|------|--------|
| **Fases 1–4 (MVP código)** | Concluídas |
| **Migrações Supabase** | **001 → 013** no repo; **011, 012 e 013** aplicadas no Supabase |
| **Migração 011** | Aplicada no Supabase (2026-05-20) |
| **Deploy produção** | **Próximo passo** — [`DEPLOY.md`](DEPLOY.md) (ordem recomendada no topo do guia) |
| **Validação** | Checklist manual pendente — [`docs/MANUAL_VALIDATION.md`](docs/MANUAL_VALIDATION.md); `npm test` + build OK em 2026-05-20 |

**Conclusão de roadmap:** MVP/fundación **quase fechado** após deploy + validação. Roadmap v2 (clientes, RLS por role, PDF servidor, etc.) é evolução opcional — ver secção «Retomar».

---

## Feito nesta linha de trabalho

- Revisão externa triage: [`docs/EXTERNAL_REVIEW_TRIAGE.md`](docs/EXTERNAL_REVIEW_TRIAGE.md)
- ADR dados: [`docs/ADR-001-data-access.md`](docs/ADR-001-data-access.md)
- Engines com `decimal.js` + testes unitários
- Middleware: guarda cookie (sem Supabase no Edge)
- Validação `final_price_override`
- **012** — `current_org_id` + API keys SELECT só admin
- **013** — `webhook_events`, RPC `list_webhooks_for_dispatch`, dispatch com log
- UI: Integrações (gate admin), histórico webhooks, sanitização modelos (atividades obsoletas)
- Docs: `MANUAL_VALIDATION.md`, `DEPLOY.md` atualizado, README

---

## Pendente imediato (próxima sessão)

1. [x] Correr **011** no Supabase (2026-05-20)
2. [x] `npm test` + `npm run build` (2026-05-20)
3. [ ] Checklist manual (prioridade T1–T6 webhooks/segurança em `MANUAL_VALIDATION.md`)
4. [ ] **Deploy Vercel** + `NEXT_PUBLIC_SITE_URL` + redirects Supabase
5. [x] `ROADMAP.md` — v1 fecho / v2 backlog ([`ROADMAP.md`](ROADMAP.md))

---

## Pendente v2 (não bloqueia MVP)

- RLS por role em orçamentos — `docs/sql-drafts/012_role_aware_rls.sql` (decisão produto)
- Módulo **clientes** (`client_id` já no schema)
- Retry automático webhooks (`pending`/`failed`)
- Des-stub `estimate.actions` / `proposal.actions` (migração gradual)
- PDF servidor (hoje: Imprimir nas rotas)
- Convites email reais (Resend) vs 011 só utilizador registado
- E2E Playwright, codegen Supabase CI

---

## Migrações Supabase

Ordem: [`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md) — `001` … `013`

| # | Ficheiro | Supabase (utilizador) |
|---|----------|------------------------|
| 011 | `011_org_member_invites.sql` | Aplicada |
| 012 | `012_security_hardening.sql` | Aplicada |
| 013 | `013_webhook_events.sql` | Aplicada |

---

## Dev local

```powershell
cd "c:\Users\Fabio.RUSSO\Documents\Software orçamento\vertice"
npm run dev          # http://localhost:3001
npm run dev:clean    # se cache/porta falhar
npm test
npm run build
```

`.env.local`: `NEXT_PUBLIC_SUPABASE_*`, `NEXT_PUBLIC_SITE_URL=http://localhost:3001`  
Rede corporativa: `SUPABASE_INSECURE_SSL=true` (só dev; **não** em produção)

---

## Arquitetura (lembrar ao retomar)

- **Leituras críticas:** browser Supabase (SSL Node em alguns ambientes)
- **Auth:** layout `(dashboard)` + `getSessionContext()`; middleware só cookie
- **Motores:** `lib/engines/` — puro, decimal, margem = markup pós-overhead
- **Webhooks:** publish → `POST /api/webhooks/dispatch` → `webhook_events`
- **Integrações:** só admin/owner na UI; membros bloqueados (012)

---

## Documentos úteis

| Doc | Uso |
|-----|-----|
| [`README.md`](README.md) | Setup rápido |
| [`DEPLOY.md`](DEPLOY.md) | Vercel |
| [`docs/MANUAL_VALIDATION.md`](docs/MANUAL_VALIDATION.md) | Testes manuais |
| [`IMPLEMENTATION_REVIEW.md`](IMPLEMENTATION_REVIEW.md) | Auto-revisão vs spec |
| [`docs/EXTERNAL_REVIEW_TRIAGE.md`](docs/EXTERNAL_REVIEW_TRIAGE.md) | Plano pós-revisão Claude |

---

## Retomar no Cursor

Sugestão de prompt:

> Retomar Vértice a partir de `SESSION_CHECKPOINT.md`. Prioridade: [deploy | 011 | validação | item v2].
