"use server";

/** AI Server Actions — Phase 2 implementation. */

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};
