#!/usr/bin/env node
/**
 * Fail when the linked Supabase database is out of step with
 * supabase/migrations/, before any code runs against it.
 *
 * Code that reads a column, function or foreign key from a migration that the
 * database has not had applied fails at runtime with errors such as PGRST200
 * ("Could not find a relationship ... in the schema cache") or 42703
 * (undefined column). This check finds that state up front.
 *
 *   npm run db:check
 *
 * Runs before `npm run dev` (root `predev`). To run against a database you
 * know is behind on purpose (e.g. a local stack), set ATLAS_SKIP_DB_CHECK=1.
 * Exit codes:
 *   0  in step, or nothing to check (no Supabase CLI, project not linked)
 *   1  the database is missing a repo migration (code here would fail on it)
 *
 * A database that is ahead (has a migration from another branch that this
 * checkout lacks) only warns: code here still runs against it, but a
 * `supabase db push` from here will refuse until that file is merged in.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Parse `supabase migration list` output into versions present only locally
 * (not applied) and only remotely (applied, file missing from this checkout).
 * @param {string} output
 * @returns {{ localOnly: string[]; remoteOnly: string[]; rows: number }}
 */
export function parseMigrationList(output) {
  const localOnly = [];
  const remoteOnly = [];
  let rows = 0;
  for (const line of output.split("\n")) {
    const cells = line.split("|").map((cell) => cell.replace(/`/g, "").trim());
    if (cells.length < 3) continue;
    const [local, remote] = cells;
    if (!/^\d{14}$/.test(local) && !/^\d{14}$/.test(remote)) continue;
    rows += 1;
    if (local && !remote) localOnly.push(local);
    if (remote && !local) remoteOnly.push(remote);
  }
  return { localOnly, remoteOnly, rows };
}

/** Versions applied to the database (present in the Remote column). */
function appliedVersions(output) {
  return output
    .split("\n")
    .map((line) => line.split("|").map((cell) => cell.replace(/`/g, "").trim())[1] ?? "")
    .filter((remote) => /^\d{14}$/.test(remote));
}

/** The project ref in a Supabase URL such as https://abc123.supabase.co, else null. */
export function projectRefFromUrl(url) {
  const match = /^https:\/\/([a-z0-9]+)\.supabase\.co\b/i.exec(url.trim().replace(/^["']|["']$/g, ""));
  return match ? match[1] : null;
}

/** SUPABASE_URL from backend/.env, read for its host only. */
function backendProjectRef() {
  const envFile = path.join(ROOT, "backend/.env");
  if (!fs.existsSync(envFile)) return null;
  const line = fs
    .readFileSync(envFile, "utf8")
    .split("\n")
    .find((l) => /^\s*SUPABASE_URL\s*=/.test(l));
  return line ? projectRefFromUrl(line.slice(line.indexOf("=") + 1)) : null;
}

function main() {
  if (process.env.ATLAS_SKIP_DB_CHECK === "1") {
    console.warn("db:check skipped: ATLAS_SKIP_DB_CHECK=1.");
    return 0;
  }
  const refFile = path.join(ROOT, "supabase/.temp/project-ref");
  if (!fs.existsSync(refFile)) {
    console.warn("db:check skipped: no linked Supabase project (run `supabase link --project-ref <ref>`).");
    return 0;
  }
  const linkedRef = fs.readFileSync(refFile, "utf8").trim();

  let output;
  try {
    output = execFileSync("supabase", ["migration", "list", "--linked"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    const reason = error.code === "ENOENT" ? "the Supabase CLI is not installed" : "`supabase migration list` failed";
    console.warn(`db:check skipped: ${reason}.`);
    return 0;
  }

  const { localOnly, remoteOnly, rows } = parseMigrationList(output);
  if (rows === 0) {
    console.warn("db:check skipped: could not read `supabase migration list` output.");
    return 0;
  }

  const envRef = backendProjectRef();
  if (envRef && envRef !== linkedRef) {
    console.warn(
      `db:check: backend/.env points at ${envRef} but the CLI is linked to ${linkedRef}; this checked ${linkedRef} only.`,
    );
  }

  if (remoteOnly.length > 0) {
    console.warn(`db:check: ${linkedRef} has migrations this checkout lacks: ${remoteOnly.join(", ")}`);
    console.warn("  They came from another branch; merge it (usually develop) before running `supabase db push` from here.");
    console.warn("  Do NOT run `supabase migration repair --status reverted`: a later push would apply them twice.");
  }

  if (localOnly.length === 0) {
    console.log(`db:check: ${linkedRef} has every migration in supabase/migrations/.`);
    return 0;
  }

  console.error(`db:check FAILED for linked project ${linkedRef}.`);
  console.error(`\n  Not applied to the database: ${localOnly.join(", ")}`);
  console.error("  Code on this branch will fail against it (e.g. PGRST200, 42703). Apply them first:");
  console.error("    supabase db push --linked --dry-run && supabase db push --linked");
  const newestApplied = [...remoteOnly, ...appliedVersions(output)].sort().at(-1);
  const outOfOrder = localOnly.filter((version) => newestApplied && version < newestApplied);
  if (outOfOrder.length > 0) {
    console.error(
      `  ${outOfOrder.join(", ")} sorts before ${newestApplied}, which is already applied. Rename it to a later timestamp or the push will refuse it.`,
    );
  }
  return 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exitCode = main();
}
