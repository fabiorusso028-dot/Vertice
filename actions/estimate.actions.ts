"use server";

/**
 * Estimate Server Actions — WIP (ADR-001 pattern 3).
 * Mutations today: browser Supabase in `estimate-editor.tsx` / `estimate-workflow.tsx`.
 * Un-stub per feature; do not remove until callers migrate.
 */

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};

/** @deprecated Stub — use estimates list page client loader until implemented. */
export async function listEstimates(): Promise<ActionResult<unknown[]>> {
  return { data: [] };
}
