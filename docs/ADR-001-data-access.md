# ADR-001: Data access patterns

**Status:** Accepted  
**Date:** 2026-05-19  
**Context:** MVP with Supabase; corporate SSL broke reliable server-side fetch in some environments.

## Decision

Use **three** allowed patterns. New code must pick one explicitly.

### 1. Server read on first paint (preferred for lists)

- **Where:** Server Components, `lib/modules/*/repository.ts`
- **Client:** `createClient()` from `lib/supabase/server`
- **Use for:** Initial catalog loads (activities, materials), SEO-safe pages, low-churn admin tables

### 2. Browser read/write (allowed for interactive screens)

- **Where:** `"use client"` loaders and editors
- **Client:** `createClient()` from `lib/supabase/client`
- **Use for:**
  - Estimate editor (lines, qty, live totals)
  - Proposals, internal/client print views
  - Dashboard KPIs when server fetch is unreliable
  - Settings org block, templates, audit, integrations
- **Rule:** Call `formatLoadErrorMessage` for user-facing errors; no raw migration filenames in UI copy

### 3. Server Actions for mutations (target state)

- **Where:** `actions/*.actions.ts` with `requireOrgId()` / `getSessionContext()`
- **Use for:** Creates/updates that must be validated centrally (catalog, org settings, publish, overrides)
- **Rule:** Validate inputs in action; revalidate paths after success
- **Current gap:** `estimate.actions.ts` / `proposal.actions.ts` are stubs — new estimate mutations should extend actions **or** document exception in PR

## Not allowed

- `SUPABASE_SERVICE_ROLE_KEY` in `app/`, `components/`, `actions/` (migrations/tools only)
- New duplicate stats logic (extend `lib/engines` or one loader, not both server + client copies without reason)
- Direct `fetch` to Supabase REST from API routes bypassing RLS (use RPCs with key verification)

## Auth

- Route protection: `(dashboard)/layout` + lightweight `middleware.ts` cookie check
- Do not rely on middleware alone for session refresh
- Active org: `session.activeOrgId` from `getSessionContext()`

## Testing

- **Engines:** unit tests (no I/O)
- **Actions:** integration tests when added
- **UI:** E2E for critical paths later

## Consequences

- Some duplication between `lib/modules` and `*-client.ts` loaders until server SSL is stable everywhere
- Migrating a screen from (2) to (3) is done **feature-by-feature**, not big-bang
