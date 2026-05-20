# External architecture review — triage (Vértice)

**Source:** `ARCHITECTURE_REVIEW.md` (Claude, 2026-05-19)  
**Compared against:** current repo + `IMPLEMENTATION_REVIEW.md`  
**Principle:** preserve MVP, improve incrementally, no rewrite.

---

## Executive alignment

The external review **largely agrees** with our self-assessment. It correctly elevates four “public beta blockers” and correctly praises `lib/engines/`, Supabase RLS tenancy, and migration discipline.

**Where we disagree or nuance:**

| External claim | Codebase reality |
|----------------|------------------|
| Middleware should call `createServerClient` on Edge | **Conflicts** with why middleware was disabled: corporate SSL / `fetch failed` on Edge in dev. Production Vercel may work; dev may not. Prefer **cookie-presence guard** + keep Node layout auth. |
| Protected paths `/(dashboard)` | **Incorrect** for App Router URLs. Routes are `/`, `/estimates`, `/settings`, etc. — route groups are not in the URL. |
| `org_webhooks.secret` readable by all members | **Partially wrong.** `010` policies restrict webhooks to `user_is_org_admin`. **But** `org_api_keys` allows **SELECT for all org members** (prefix/metadata exposure). |
| Sprint A “middleware 0.5 days” with full Supabase session | Underestimates Edge SSL regression risk for your environment. |
| Full webhook outbox + Edge cron in Sprint A | Right direction; **too large** for one incremental PR. Split: validate + server-side enqueue first. |
| CQRS / ORM / SSO “do not fix” | **Agree** — matches our posture. |

---

## A. HIGH PRIORITY (implement now — pragmatic subset)

These are valuable **now**, low blast radius, preserve architecture.

| # | Recommendation | Why now | Implementation approach |
|---|----------------|---------|-------------------------|
| A1 | **Decimal-safe money math in `lib/engines/`** | Real contractual risk; contained to pure functions | `decimal.js` internally; round half-up to 2 dp at boundaries; engine unit tests |
| A2 | **Document margin convention** | External review correct: markup-on-cost vs margin-on-revenue | Comment + README note; confirm with business owner |
| A3 | **Data-access ADR** | Stops pattern drift without refactor | `docs/ADR-001-data-access.md` |
| A4 | **Middleware guard (no Edge Supabase)** | Closes “route outside layout” gap without SSL regression | Cookie-based session hint; allowlist public routes |
| A5 | **Server-side validation for `final_price_override`** | Client-only check today (`>= 0` only) | Shared `lib/validation/estimate.ts`; use in override UI + future actions |
| A6 | **Engine unit tests** | Protect best layer in the codebase | Extend vitest beyond `parse-db-error` |

**Deferred within “Sprint A” but still high before customers:**

| # | Item | Why deferred one step |
|---|------|------------------------|
| H7 | Role-aware RLS (migration 012) | Behavior change for all `member` users; needs product decision + QA |
| H8 | Webhook outbox + server dispatch | Needs migration 013 + worker; do after H7 decision |
| H9 | Harden `current_org_id()` | SQL migration; bundle with 012 |

---

## B. MEDIUM PRIORITY (later phases)

| Item | Notes |
|------|--------|
| Un-stub `actions/estimate.actions.ts` | Move mutations incrementally; editor stays reactive-read via client |
| `current_org_id()` membership join | Migration 012 — pair with RLS |
| Supabase type codegen in CI | Needs `SUPABASE_PROJECT_ID` secret; do when schema stabilizes |
| `org_id` on `estimate_items` + trigger | Performance at scale; not urgent &lt; 500 estimates/org |
| Missing indexes (review list) | Partially already in 004; add audit/template indexes when needed |
| Dashboard stats RPC / materialized view | Client loader already works; optimize when perf measured |
| Template stale-activity validation on apply | No schema change; server action when templates touched |
| Restrict `org_api_keys` SELECT to admin | **Valid** — migration patch on 010 policies |
| Webhook: server-side dispatch only | Remove browser `fetch` to dispatch |
| E2E smoke test | Playwright — post-deploy |
| Clients table early | Schema only; reduces FK drift |

---

## C. FUTURE ENTERPRISE CONCERNS

Valid but **premature** for foundation/MVP:

- Immutable `estimate_versions` + legal snapshots  
- Playwright PDF pipeline + storage  
- SSO / SAML  
- BullMQ / Inngest full job platform  
- CQRS  
- Optimistic locking (`updated_at_version`)  
- API cursor pagination at scale  
- Audit partitioning / archive tables  
- `platform_admins` separate table + immutable admin audit  
- Per-org profitability thresholds in DB  
- Rate limiting / WAF rules on `/p/[token]`  
- Email invites (Resend)  
- Normalized `template_items` table  

---

## D. OVERENGINEERING RISKS (from external review)

| Recommendation | Verdict |
|----------------|---------|
| Full middleware Supabase session refresh on Edge | **Overkill / risky** in your dev environment — use cookie guard + layout |
| CQRS | Correctly marked “do not fix” by external review |
| Prisma/Drizzle now | Unnecessary |
| Stage 3 “components with zero Supabase” in one pass | **Over-scoped** — do Stage 1–2 per feature |
| Materialized view + view refresh infra before measuring | **Premature** |
| Separate `platform_admins` table before first enterprise deal | **Premature** |
| Big-bang role RLS without UX for “member can edit draft” | Can **block daily use** if wrong |

---

## Conflicts with current architecture direction

| Direction we chose | External pressure | Resolution |
|--------------------|-------------------|------------|
| Browser Supabase for reads/writes on key pages | “Use repositories + server actions only” | **Keep browser** for SSL; mutations migrate **gradually** to actions |
| Print-as-PDF | “Playwright Edge Function” | **Keep print** for MVP; PDF service is Sprint C |
| Version integer on row | “Immutable snapshots” | **Keep** until legal/commercial need proven |
| Passthrough middleware | “Full SSR middleware auth” | **Hybrid:** cookie guard now; optional Supabase middleware only in production if verified |
| Hand-written `database.ts` | “Generated types only” | **Codegen in CI** when migrations slow down |

---

## What SHOULD change (near term)

1. `lib/engines/*` — decimal arithmetic + tests + formula documentation  
2. `middleware.ts` — lightweight auth gate (no network)  
3. `docs/ADR-001-data-access.md` — team policy  
4. `lib/validation/estimate.ts` — override rules  
5. Prepare SQL drafts: `012_role_rls.sql`, `012_current_org_id_hardening.sql`, `013_webhook_outbox.sql` (not auto-applied)

## What should NOT change (now)

- Overall folder layout (`app/`, `lib/engines`, `lib/modules`, `components/`)  
- Supabase Auth + cookie SSR session model  
- Multi-org RPC model (`008`/`009`)  
- Public portal RPC approach (`007`)  
- Dual output via separate preview components + `build-client-proposal`  
- Browser loaders on estimates/proposals/dashboard (until server SSL proven everywhere)  
- Print CSS workflow  
- Stub `estimate.actions` — **rename/document as WIP**, un-stub per feature not in one PR  

## Migration risks

| Change | Risk |
|--------|------|
| Role-aware RLS | Members lose approve/publish/delete — **breaking** for current teams |
| `current_org_id()` hardening | May return null → more redirects — **acceptable** vs silent wrong-org |
| Webhook outbox | Requires backfill/dual-write during transition |
| `org_id` on `estimate_items` | Trigger maintenance; backfill for existing rows |
| Decimal engine | UI may show 1 cent differences vs old values — **acceptable** if rounded consistently |

## Expected long-term benefits

- Engines stay trustworthy → everything else can stay pragmatic longer  
- ADR reduces duplicate patterns → cheaper features  
- RLS roles → real multi-user construction workflows  
- Outbox → integrations trustworthy  
- Codegen → fewer production type/schema mismatches  

---

## Ideal development order (from here)

1. **Now:** decimal engines + tests + ADR + middleware cookie guard + override validation  
2. **Before beta customers:** migration 012 (RLS roles + `current_org_id`) + restrict API key SELECT  
3. **Before integrations SLA:** webhook outbox + server publish hook  
4. **Stabilization:** codegen CI, template validation, first real `estimate.actions` mutations  
5. **Pre-launch product:** clients table, PDF service, E2E  
6. **Post-revenue:** version snapshots, API pagination, optimistic locking  

---

## Implementation log (this repo)

| Item | Status |
|------|--------|
| `docs/ADR-001-data-access.md` | Done |
| `lib/engines/money.ts` + decimal in line/estimate/profitability engines | Done |
| `lib/engines/estimate-calculator.test.ts` | Done (6 tests total with `parse-db-error`) |
| `lib/validation/estimate.ts` + override modal | Done |
| `lib/supabase/middleware.ts` cookie guard (no Edge Supabase) | Done |
| Margin convention note in README | Done |
| SQL drafts `012_*`, `013_*` | Done under `docs/sql-drafts/` — **not** applied as migrations |
| `012_security_hardening.sql` (org_id + API keys SELECT) | Done in repo — aplicar no Supabase |
| Migration role RLS on estimates | **Pending** — `docs/sql-drafts/012_role_aware_rls.sql` |
| `013_webhook_events.sql` + dispatch com log | Done in repo — aplicar no Supabase |
| Retry worker / cron para pendentes | **Future** — entrega e sincrona hoje |
| Integrations UI admin gate | Done — `integrations-section.tsx` |
