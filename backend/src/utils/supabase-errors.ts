/**
 * @file supabase-errors.ts
 * @module backend/utils
 *
 * Generic PostgREST/Postgres error formatting, shared by every controller
 * that lets a Supabase error reach the global error handler (see app.ts)
 * instead of formatting it locally. Centralizing this is what lets us
 * decide, in one place, how much of a Postgres error (message vs. hint vs.
 * code) is safe to expose to a client — full detail for a 4xx caused by the
 * client's own input, a generic message for a 5xx that might leak schema
 * or query internals.
 */

/**
 * Errors that mean the database does not have a table, column, function or
 * foreign key the code expects: a migration the code depends on has not been
 * applied (see `npm run db:check`). The code is right; the database is behind.
 *
 * PGRST200 relationship (foreign key) · PGRST202 function · PGRST204 column ·
 * PGRST205 table — all "not in the schema cache" — and Postgres 42703 undefined
 * column, 42P01 undefined table, 42883 undefined function.
 */
const SCHEMA_DRIFT_CODES = new Set(["PGRST200", "PGRST202", "PGRST204", "PGRST205", "42703", "42P01", "42883"]);

export function isSchemaDriftError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("code" in error)) return false;
  return SCHEMA_DRIFT_CODES.has(String((error as { code?: unknown }).code ?? ""));
}

export const SCHEMA_DRIFT_MESSAGE =
  "The database is missing a migration this version of Atlas needs. A developer can find it with `npm run db:check`.";

export function supabaseErrorStatus(error: unknown): number {
  if (isSchemaDriftError(error)) return 503;
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code?: string }).code ?? "");
    // PostgREST data/format errors (e.g. invalid type, unknown column)
    if (code.startsWith("22") || code.startsWith("23")) {
      return 400;
    }
  }
  return 500;
}

export function formatSupabaseError(error: unknown, status: number): string {
  if (isSchemaDriftError(error)) return SCHEMA_DRIFT_MESSAGE;
  if (status >= 500) return "Internal server error";

  if (error && typeof error === "object" && "message" in error) {
    const e = error as { message?: string; details?: string; hint?: string; code?: string };
    const parts = [e.message, e.details, e.hint, e.code ? `(${e.code})` : ""].filter(Boolean);
    if (parts.length > 0) return parts.join(" — ");
  }
  if (error instanceof Error) return error.message;
  return "Request failed";
}
