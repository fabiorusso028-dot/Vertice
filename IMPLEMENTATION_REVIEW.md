# Vértice — Implementation Review

**Date:** 2026-05-19  
**Scope:** Codebase review vs original specification and architecture intent  
**Method:** Analysis of `app/`, `lib/`, `actions/`, `components/`, `supabase/migrations/001–011`

This document is a **critical, transparent** technical review. It does not defend implementation choices by default.

---

## Executive summary

The project is a **credible Phase 1–4 MVP**: estimates, proposals, public portal, multi-org, API hooks, and dual **views** (internal vs client) work in development.

It is **not** architecturally complete relative to the original “modular repositories + server actions” story. That layer was **partially abandoned** in favor of shipping around **Supabase + client-side loaders** (especially for corporate SSL issues).

Largest gaps for production-grade SaaS:

- **Authorization** (roles exist in UI/SQL but RLS is org-wide, not role-aware on data)
- **Immutable versioning** (version counter only)
- **PDF automation** (print CSS only; generators are stubs)
- **Test coverage** (4 unit tests on error parsing)
- **Operational hardening** (deploy documented, not verified in this review)
- **Business logic in React components** instead of a domain layer

---

## 1. Architectural / technical decisions NOT explicitly requested

| Decision | What was done |
|----------|----------------|
| **Browser-first reads/writes** | Many screens use `createClient()` in `"use client"` loaders instead of Server Components + repositories only. |
| **Disabled Edge auth** | `middleware.ts` is a no-op; session only in Node layouts + client. |
| **Corporate SSL workaround** | `undici` + `SUPABASE_INSECURE_SSL` + `lib/supabase/fetch.ts` for server Supabase. |
| **Hand-maintained `Database` types** | `lib/types/database.ts` instead of Supabase CLI codegen. |
| **Print = “PDF”** | Client/internal “PDF” is **browser print** (`.proposal-print` in CSS), not generated files. |
| **Version = integer on same row** | “Publish version” bumps `estimates.version`; no `estimate_versions` snapshot table. |
| **Multi-org model** | `org_memberships` + `profiles.active_org_id` + RPCs (`switch_active_org`, `create_organization`). |
| **Invite = link existing user** | `invite_org_member` looks up `auth.users` by email; no email invite / magic link flow. |
| **API auth in Postgres** | REST uses RPC `api_export_*` + hashed keys in DB, not a dedicated API gateway layer. |
| **Webhooks from UI** | After publish, client calls `POST /api/webhooks/dispatch` (fire-and-forget `.catch(() => undefined)`). |
| **`force-dynamic` on dashboard layout** | Whole authenticated app opts out of static generation. |
| **Duplicate dashboard stats logic** | `load-dashboard-client.ts` reimplements `pipeline-stats.ts` / `profitability-overview.ts` for the browser. |

---

## 2. Why those decisions were introduced

| Decision | Reason |
|----------|--------|
| Browser loaders | Repeated `fetch failed` / SSL issues on corporate networks; browser Supabase worked while server Node did not. |
| Passthrough middleware | Edge cannot use `undici`/custom CA; Supabase calls from middleware broke navigation. |
| Manual types | Migrations evolved quickly (001→011); codegen was not wired into the workflow. |
| Print vs PDF | Fastest path to “client document” without Puppeteer, Edge PDF, or storage pipeline. |
| Version counter | Minimal workflow signal + audit trigger hook; not full document management. |
| RPC API keys | Keeps export logic near RLS/org boundary in SQL; avoids exposing service role in Next routes. |

---

## 3. Trade-offs considered (implicitly)

| Choice | Upside | Downside |
|--------|--------|----------|
| Client Supabase | Works behind SSL inspection; snappy UX after load | Logic in UI; harder to test; duplicate code paths |
| Server repos (partial) | Clean reads on some pages | Two patterns; inconsistency |
| RLS-only security | Simple multi-tenant | No fine-grained roles in DB |
| Security definer RPCs | Powerful admin flows | Must audit each function carefully |
| Monolithic Next app | Speed | No separate API service, workers, or queues |

---

## 4. Libraries / frameworks / tools beyond original requirements

| Addition | Role |
|----------|------|
| **`undici`** | Custom `fetch` for server Supabase (SSL / dispatcher in dev) |
| **`@supabase/ssr` 0.10.x** | Cookie session (upgraded for TypeScript compatibility) |
| **`vitest`** | 4 tests on `parse-db-error` (CI smoke only) |
| **shadcn + Radix** | UI (standard for stack) |
| **`class-variance-authority`, `clsx`, `tailwind-merge`** | shadcn utilities |

**Not added:** Prisma/Drizzle, PDF library, job queue, email provider, observability SDK.

---

## 5. Why those tools were selected

- **undici:** Only practical fix for `UNABLE_TO_GET_ISSUER_CERT_LOCALLY` on server-side Supabase in dev.
- **@supabase/ssr 0.10:** Required to fix `never` types and align with `@supabase/supabase-js` 2.105+.
- **vitest:** Lightweight CI check without full E2E setup.
- **shadcn:** Accelerate dashboard UI without custom design system.

---

## 6. Assumptions made during implementation

1. Single primary market: EUR, Portuguese UI, no VAT engine.
2. One estimate ≈ one proposal (`proposals.estimate_id` unique).
3. Org isolation via `current_org_id()` is sufficient for tenancy.
4. All org members may edit estimates, materials, proposals (RLS does not distinguish `member` vs `admin` on data tables).
5. Users invite colleagues who **already registered** with the same email.
6. “Version” is informational, not immutable legal snapshots.
7. Activities drive lines; deep line editing (supplier/subcontractor/grouping) is rare.
8. Corporate dev environment matters as much as cloud production (SSL workarounds).
9. Supabase Auth is the only identity provider.
10. OpenAI is optional — templates work without AI.

---

## 7. Intentionally simplified

- Workflow: linear `draft → review → approved → archived` buttons, no approval assignments.
- Client: `client_name` text field only; `client_id` column unused in UI.
- Suppliers: table exists; **no CRUD UI**; materials forms ignore `supplier_id`.
- Line items: add from activity + quantity; limited per-line field editing in UI.
- Audit: **estimates table only** (trigger); not items/proposals/materials.
- Reporting: dashboard pipeline + profitability cards only.
- API: read-only export RPCs, not full CRUD.
- Tests: error-message helper only.
- i18n: none.

---

## 8. Placeholders / technical stubs

| Item | Location | Status |
|------|----------|--------|
| Estimate server actions | `actions/estimate.actions.ts` | `listEstimates` returns `{ data: [] }` — placeholder |
| Proposal server actions | `actions/proposal.actions.ts` | Comment only — placeholder |
| Client PDF generator | `lib/generators/client-proposal-pdf.ts` | Throws — use Print |
| Internal PDF generator | `lib/generators/internal-pdf.ts` | Throws — use Print |
| Module index | `lib/modules/index.ts` | Exports only activities + materials repos |

---

## 9. Likely future technical debt

- Dual data access (server repository vs client Supabase in components).
- Duplicated business logic (dashboard client loader vs server modules).
- Dual type sources (`database.ts` vs `phase3.ts` for audit/templates).
- Manual migrations without automated apply/verify in CI.
- No migration rollback strategy.
- Version semantics confusing users (v1 draft → first publish = v2) without snapshot history.
- Webhook delivery: no persistence, retries, or signing standard.
- `profiles.org_id` + `active_org_id` + `org_memberships` — three sources of truth to keep aligned.
- Placeholder server actions undermine modular architecture documentation.

---

## 10. Architectural decisions to revisit at scale

- **Tenancy:** JWT claims or strict `org_id` on every policy with membership joins.
- **Authorization:** RBAC in DB (policies per role) or app-level policy engine.
- **Versioning:** immutable `estimate_versions` + `proposal_versions` with published PDF hash.
- **PDF:** dedicated render service (Playwright) + object storage + signed URLs.
- **Events:** outbox table + worker for webhooks instead of inline `fetch` from browser.
- **API:** versioned REST with rate limits, OpenAPI, scoped permissions per key.
- **Search/reporting:** read replicas or warehouse; avoid loading all estimates + items on every dashboard visit.
- **Codegen:** Supabase types generated in CI from remote schema.

---

## 11. NOT production-ready (by area)

| Area | Status |
|------|--------|
| Auth/session | Workable for beta; middleware does not protect routes at edge |
| Multi-tenant RLS | Beta; role-blind within org |
| Estimate editor | Functional MVP; not enterprise editing |
| PDF | **Not production** as automated deliverable |
| Email/notifications | **Missing** |
| Backups/DR | Supabase operator responsibility — not in app |
| Observability | No Sentry/logging/metrics |
| Rate limiting / abuse | Public `/p/[token]`, API keys, webhooks — minimal |
| E2E tests | **Missing** |
| Deploy | Documented in `DEPLOY.md`; execution not verified here |

---

## 12. Enterprise redesign (what would change)

1. **Domain layer:** `EstimateService`, `ProposalService` — UI calls services, not Supabase.
2. **Command/query split:** writes via validated commands; reads via cached queries.
3. **Snapshot versioning** and legal audit trail (who published what, when, PDF checksum).
4. **Identity:** SSO (SAML/OIDC), org invites via email + invite tokens.
5. **Financial engine:** VAT modes, currency, rounding rules, margin floors enforced server-side.
6. **Async jobs:** BullMQ/Inngest for webhooks, PDF, AI.
7. **Infrastructure:** Vercel + Supabase Pro + RLS review + WAF + secrets rotation.
8. **Compliance:** data retention, export/delete per tenant, audit immutability.

---

## 13. Tightly coupled modules

- **`estimate-editor.tsx`** ↔ Supabase client ↔ `computeLineTotals` ↔ DB row shape.
- **`estimate-workflow.tsx`** ↔ status constants ↔ webhook route ↔ audit trigger (implicit).
- **`*-page-loader.tsx`** ↔ `load-*-client.ts` ↔ `formatLoadErrorMessage` ↔ migration strings.
- **Multi-org:** `use-org-memberships`, RPCs, sidebar, `require-org-id`, RLS `current_org_id()`.
- **Proposals:** editor + `build-client-proposal` + public RPC + portal page — no single domain model.

---

## 14. Bottlenecks

- Dashboard: `select *, estimate_items(*)` for **all org estimates** on every dashboard load.
- Pipeline stats: same pattern in server modules.
- Audit log: unbounded growth; only `limit 50` in UI.
- Public proposal RPC: security definer per request — OK at small scale.
- API export RPC: likely full-table export per org — **will not scale** without pagination.
- Two browser tabs editing same estimate: last write wins; no optimistic locking.

---

## 15. Missing security considerations

- No RBAC on data (member can approve/archive if UI allows).
- No explicit CSRF strategy documented for cookie auth + server actions.
- Webhook dispatch: any logged-in org user can trigger for an `estimateId` in org.
- API keys: hashed, but no scopes, IP allowlist, or rotation policy in product.
- Public token: UUID — OK if unguessable; no rate limit on `/p/[token]`; no view audit.
- `is_platform_admin`: SQL flag only — powerful, easy to misconfigure.
- `org_webhooks.secret` stored in DB — exposure depends on RLS/select policies.
- No content security for AI prompts.
- No file upload validation (attachments not implemented).
- `SUPABASE_SERVICE_ROLE_KEY` optional — dangerous if used carelessly later.

---

## 16. Database patterns that may become problematic

- `client_id uuid` on estimates without `clients` table — orphan FK if wired later.
- `profiles.org_id` duplicated with `org_memberships` — drift risk on switch/create org.
- `estimate_items` without `org_id` — RLS via subquery on estimates (heavier at scale).
- Templates store `items` as JSONB — no referential integrity to activities.
- Audit `to_jsonb(old/new)` — large rows; no partitioning/archival.
- Version on estimate only — republishing overwrites semantic “version” without history.
- Missing indexes to consider later: `audit_log(record_id)`, `estimate_items(activity_id)`.
- RPCs reading `auth.users` (011) — coupling to Supabase Auth schema.
- RLS `for all` policies — no read-only role at DB level.

---

## 17. Optimized for dev speed vs long-term scalability

**Speed-first:** client loaders, print PDF, manual types, duplicated dashboard logic, webhook fire-and-forget, minimal tests, security definer RPCs, single Next monolith.

**Not yet optimized for:** large tenants, compliance, high API volume, many concurrent editors, historical analytics, automated ops.

---

## Current folder structure

```
app/
  (auth)/              login, register, reset
  (dashboard)/         dashboard, estimates, databases, templates, audit,
                       settings, integrations, admin/organizations
  p/[token]/           public proposal portal
  api/                 ai/cost-prediction, ai/proposal, v1/estimates, webhooks/dispatch

actions/               auth, activity, material, organization
                       (+ stub estimate, proposal)

components/            estimate, proposal, dashboard, admin, settings,
                       databases, templates, audit, layout, ui

lib/
  engines/             estimate-calculator, line-item-calculator, profitability-engine
  modules/             activities, materials, estimates, proposals, audit, templates (partial)
  estimates/           load bundles, mappers, profitability, historical stats
  dashboard/           load-dashboard-client.ts (duplicates module logic)
  proposals/           build/load client, public parse
  auth/                session, org switch, hooks, require-org-id
  supabase/            client, server, fetch, parse-db-error, format-load-error
  ai/                  OpenAI wrappers
  generators/          PDF stubs
  types/               database.ts, estimate.ts, phase3.ts
  api/                 parse-api-key

supabase/
  migrations/          001–011 SQL
  MIGRATIONS.md        ordered migration guide

docs (project):
  README.md
  DEPLOY.md
  SESSION_CHECKPOINT.md
  IMPLEMENTATION_REVIEW.md  (this file)
```

---

## Module architecture (as-built)

```
┌─────────────────────────────────────────────────────────┐
│  React pages + client components                        │
└────────────┬──────────────────────────────┬─────────────┘
             │                              │
             ▼                              ▼
   ┌─────────────────┐           ┌─────────────────┐
   │ Server Actions  │           │ Supabase browser │
   │ (partial)       │           │ client           │
   └────────┬────────┘           └────────┬─────────┘
            │                             │
            ▼                             ▼
   ┌─────────────────┐           ┌─────────────────┐
   │ Supabase server │           │ Postgres RLS +  │
   │ client          │           │ RPCs            │
   └────────┬────────┘           └─────────────────┘
            │                             │
            └─────────────┬───────────────┘
                          ▼
                 ┌─────────────────┐
                 │ lib/engines     │  (pure math, no I/O)
                 └─────────────────┘
```

**Intended** modular repositories are only partially used. The estimate editor and workflow bypass `actions/estimate.actions.ts` entirely.

---

## Database schema overview

| Domain | Tables |
|--------|--------|
| Tenancy | `organizations`, `profiles`, `org_memberships` |
| Catalog | `activities`, `materials`, `suppliers` (suppliers barely used in UI) |
| Estimates | `estimates`, `estimate_items`, `proposals` |
| Phase 3 | `templates`, `audit_log` |
| Phase 4 API | `org_api_keys`, `org_webhooks` |

### Migrations (order)

| # | File | Purpose |
|---|------|---------|
| 001 | `001_initial_schema.sql` | Core org, profiles, activities, materials, suppliers, RLS |
| 002 | `002_patch_missing_schema.sql` | Schema patches |
| 003 | `003_org_update_policy.sql` | Org update policy |
| 004 | `004_estimates_schema.sql` | Estimates, items, proposals |
| 005 | `005_phase3_templates_audit.sql` | Templates, audit log, workflow |
| 006 | `006_phase3_audit_fix.sql` | Audit trigger fix |
| 007 | `007_proposal_public_portal.sql` | `share_token`, `get_public_proposal` |
| 008 | `008_multi_org.sql` | Multi-org memberships, RPCs |
| 009 | `009_multi_org_fix.sql` | Grants and patch after 008 |
| 010 | `010_api_integrations.sql` | API keys, webhooks, export RPCs |
| 011 | `011_org_member_invites.sql` | Invite/list members by email |

### Key RPCs

- `current_org_id`, `has_org_access`, `is_platform_admin`
- `switch_active_org`, `create_organization`
- `get_public_proposal`
- `invite_org_member`, `list_org_members`
- `create_org_api_key`, `verify_api_key`, `api_export_estimates`, `api_export_estimate`

---

## Auth flow overview

1. Register/login via Supabase Auth (client + `actions/auth.actions.ts`).
2. Trigger `handle_new_user` creates org + profile + membership (owner).
3. Session cookies via `@supabase/ssr` in server layout.
4. **Middleware does not refresh or block routes** — passthrough only.
5. `(dashboard)/layout` redirects to `/login` if `getSessionContext()` is null.
6. Active org: `profiles.active_org_id ?? org_id` in session context.
7. Org switch: RPC `switch_active_org` from sidebar / admin.

---

## Supabase usage overview

| Pattern | Where |
|---------|--------|
| Browser client | Estimates list/detail, proposals, internal PDF, dashboard, settings org, templates, audit, integrations |
| Server client | Activities/materials pages (initial load), some API routes, optional server repos |
| RLS | Org-scoped via `current_org_id()` and `has_org_access()` (008+) |
| Security definer RPCs | Multi-org, API keys, public proposal, invites |
| Realtime | Not used |
| Storage | Not used (no file uploads) |

---

## Estimate engine overview

### 1. Line level — `lib/engines/line-item-calculator.ts`

```
direct = laborHours * laborRate + material + equipment + supplier + transport + subcontractor
lineTotal = direct (or manual override)
unitTotal = lineTotal / quantity
```

### 2. Estimate level — `lib/engines/estimate-calculator.ts`

```
directCost = sum of line direct costs
overheadCost = directCost * (overheadPct / 100)
costWithOverhead = directCost + overheadCost
margin = costWithOverhead * (marginPct / 100)
finalPrice = costWithOverhead + margin
```

### 3. Profitability — `lib/engines/profitability-engine.ts`

- Computes gross/net margin %, markup %, cost per unit.
- Thresholds: green ≥20%, amber ≥10%, red below (hardcoded).

### 4. Overrides

- Per-line: `manual_override` + `override_value`.
- Estimate-level: `final_price_override` via override modal.

### Not modeled

- VAT / tax
- Discounts
- Multi-currency per estimate
- Labor burden rules beyond simple hours × rate
- Equipment depreciation
- Phase / schedule linking

---

## 1. COMPLETED FEATURES

### Fully functional (end-to-end in dev)

| Feature | Notes |
|---------|--------|
| Auth (register/login/reset) | Supabase Auth |
| Org settings | Overhead, margin, currency (browser load) |
| Activities CRUD | Server actions |
| Materials CRUD | No supplier picker |
| Estimates list/create | Browser |
| Estimate editor | Lines from activities, qty, delete, costs, profitability |
| Workflow | Status advance, publish version, webhook trigger |
| Dual output (screen) | Internal shows costs; client proposal hides them |
| Print | CSS `.proposal-print` |
| Proposal editor | Text fields + optional AI |
| Public portal `/p/[token]` | RPC + share panel |
| Templates | Save, duplicate, archive, create estimate from template |
| Audit log | Last 50 estimate changes |
| Multi-org | Switch/create org |
| Member invite | Existing users only (011) |
| API keys + REST export | 010 |
| Webhooks on publish | Best-effort HTTP POST |
| Cost prediction | Historical P25–P75 + optional OpenAI |
| Onboarding | Static guide |
| Build + CI | `npm test`, `npm run build`, GitHub Actions |

### Partially functional

| Feature | Gap |
|---------|-----|
| Permissions/roles | UI labels + invite admin check; **RLS ignores role on data** |
| Versioning | Counter + audit; **not** immutable snapshots |
| PDF | Print only |
| Client management | `client_name` text only |
| Supplier system | Schema only |
| Labor engine | Formula yes; limited line UI |
| AI | Optional |
| Reporting | Dashboard cards only |
| Exports | API JSON only |
| Server actions (estimate/proposal) | Stubs |

### Scaffolded only

- `lib/generators/*` PDF
- Full `actions/estimate.actions` / `actions/proposal.actions`
- Notifications, attachments, backups, bulk import

---

## 2. OPEN POINTS / MISSING FEATURES

| Area | Status |
|------|--------|
| Estimate editor (full) | Partial — no `group_label` UI, limited line fields |
| Internal/client dual output | Yes (HTML/print) — not PDF files |
| PDF generation | Missing (stubs) |
| Profitability engine | Basic thresholds |
| Labor calculation | Partial |
| Supplier system | Missing UI |
| Client management | Missing entity module |
| Proposal generator | Partial (manual + AI) |
| AI integrations | Partial |
| Permissions/roles | Partial |
| Dashboards | Basic |
| Reporting | Minimal |
| Notifications | Missing |
| Audit logs | Estimates only |
| Versioning | Misleading vs true snapshots |
| Attachments/documents | Missing |
| Backups | Operator (Supabase) |
| Exports/imports | API export only |
| Production deploy | Documented, not verified |

---

## 3. MISSING BUSINESS LOGIC

- VAT / tax — not implemented
- Margin floors / approval gates — display only, no blocking
- Published immutable baseline — version number only
- Approval workflows — no assignee, rejection, comments
- Commercial lifecycle — no `sent`, `won`, `lost`
- Line validation — minimal
- Concurrent edit safety — none
- Materials catalog not linked to estimate lines
- Supplier/subcontractor costs — DB columns exist, UI does not edit
- Currency per estimate — org-level only
- Rounding — JavaScript floats
- Webhook idempotency — none
- API write operations — none

---

## 4. DATABASE RISKS

See section 16. Priority fixes:

1. Role-aware RLS for mutations
2. Version snapshot tables
3. Audit archival / partitioning
4. Paginated API export
5. Align `profiles` with `org_memberships` (single source of truth)

---

## 5. ARCHITECTURE RISKS

- Supabase lock-in at RPC + RLS + Auth level
- Business logic in UI components
- Incomplete module layer (stub actions)
- No service boundaries for PDF, webhooks, AI
- Error messages coupled to migration filenames
- Two type systems (`database.ts` vs `phase3.ts`)

---

## 6. PRODUCTION READINESS

| Level | Verdict | Why |
|-------|---------|-----|
| **Development-ready** | Yes | Local dev, migrations, core flows work |
| **Beta-ready** | Yes, with caveats | Small team, migrations applied, accept print-not-PDF and weak roles |
| **Production-ready** | No | No PDF SLA, monitoring, E2E, strong authz, webhook reliability |
| **Enterprise-ready** | No | No SSO, snapshots, compliance, quotas |

---

## 7. NEXT RECOMMENDED PRIORITIES

Ideal order to protect architecture and avoid rewrites:

| Priority | Item | Rationale |
|----------|------|-----------|
| 1 | Freeze data-access pattern | Stop adding a third Supabase call style |
| 2 | RBAC in RLS | `admin/owner` vs `member` on estimates/proposals |
| 3 | Real versioning | `estimate_versions` on publish; portal uses snapshot |
| 4 | PDF pipeline | Render service + `pdf_url` on proposals |
| 5 | Clients module | `clients` table + wire `client_id` |
| 6 | Supabase type codegen in CI | Remove manual drift |
| 7 | Webhook outbox | DB + retry worker; remove browser dispatch |
| 8 | E2E tests | Login → estimate → publish → public link |
| 9 | Production deploy | Vercel + envs + Supabase URLs + smoke checklist |
| 10 | Suppliers UI + line cost fields | Complete catalog story |
| 11 | VAT / financial rules | If required for PT market |
| 12 | Reporting / paginated API | Scale exports and analytics |

---

## Roadmap recommendations

### Now (stabilize)

- Deploy to Vercel (`DEPLOY.md`)
- Apply migration `011` if not done
- E2E smoke test on production URL
- Document Supabase backup policy

### Next product quarter

- True publish snapshots + PDF files
- Clients module + role-based approvals
- Consolidate business logic into services

### Later (scale)

- Async workers (webhooks, PDF, AI)
- API v2 with scopes and pagination
- Analytics / reporting warehouse
- SSO for enterprise

---

## Related project docs

- [`README.md`](README.md) — setup and features
- [`DEPLOY.md`](DEPLOY.md) — Vercel + environment variables
- [`SESSION_CHECKPOINT.md`](SESSION_CHECKPOINT.md) — session state and dev notes
- [`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md) — SQL migration order

---

## Document maintenance

Update this file when:

- Major architecture changes (e.g. domain layer introduced)
- New migrations beyond `011`
- Production deploy completed (update readiness section)
- Stub files replaced with real implementations
