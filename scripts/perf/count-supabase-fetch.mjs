/**
 * Preload for the memo benchmark (node --import). Appends one line per
 * fetch to the Supabase project to $PERF_FETCH_LOG, so the benchmark can
 * count round-trips per request. Requests are sent one at a time, so the
 * lines between two requests belong to the first.
 */
import { appendFileSync } from "node:fs";

const log = process.env.PERF_FETCH_LOG;
const supabaseHost = new URL(process.env.SUPABASE_URL).host;
const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (log && url.host === supabaseHost) appendFileSync(log, `${url.pathname}\n`);
  return realFetch(input, init);
};
