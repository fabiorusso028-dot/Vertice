"use server";

/**
 * Proposal Server Actions — WIP (ADR-001 pattern 3).
 * Mutations today: browser Supabase in proposal components / loaders.
 */

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};
