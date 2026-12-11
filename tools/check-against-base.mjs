#!/usr/bin/env node
/**
 * Checks a branch against the branch it merges into.
 *
 *   node tools/check-against-base.mjs [base-ref]     (default: origin/$GITHUB_BASE_REF, else origin/develop)
 *
 * 1. Grandfather lists only shrink: no file is added under a rule in
 *    each app's eslint-baseline.json and no edge to its .dependency-cruiser-known-violations.json.
 *    A rule the base does not have yet may list today's violations.
 * 2. A new migration sorts after every migration on the base, so `supabase db push`
 *    applies it in order.
 *
 * Skips (exit 0) when the base ref is not fetched, e.g. on a push build.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

/** Files added under a rule the base already had. A renamed file keeps its entry under the new name. */
export function addedBaselineEntries(base, head, renamed = new Map()) {
  return Object.entries(head).flatMap(([rule, files]) => {
    if (!(rule in base)) return [];
    const before = new Set(base[rule].map((file) => renamed.get(file) ?? file));
    return files.filter((file) => !before.has(file)).map((file) => `${rule}: ${file}`);
  });
}

/** Import edges added under a dependency-cruiser rule the base already had. */
export function addedKnownViolations(base, head) {
  const key = (v) => `${v.rule.name}: ${v.from} -> ${v.to}`;
  const baseKeys = new Set(base.map(key));
  const baseRules = new Set(base.map((v) => v.rule.name));
  return head.filter((v) => baseRules.has(v.rule.name) && !baseKeys.has(key(v))).map(key);
}

/** New migrations that would sort before (or equal to) the newest one on the base. */
export function misorderedMigrations(baseFiles, headFiles) {
  const newest = [...baseFiles].sort().at(-1) ?? "";
  return headFiles.filter((file) => !baseFiles.includes(file) && file <= newest).map((file) => `${file} sorts before ${newest}`);
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

function main() {
  const base = process.argv[2] ?? `origin/${process.env.GITHUB_BASE_REF || "develop"}`;
  try {
    git("rev-parse", "--verify", `${base}^{commit}`);
  } catch {
    console.log(`check-against-base: ${base} is not fetched; skipping.`);
    return;
  }
  const atBase = (file, fallback) => {
    try {
      return JSON.parse(git("show", `${base}:${file}`));
    } catch {
      return fallback;
    }
  };
  const atHead = (file) => JSON.parse(readFileSync(file, "utf8"));
  const problems = [];
  const renames = git("diff", "--name-status", "-M", base, "--")
    .split("\n")
    .filter((line) => line.startsWith("R"))
    .map((line) => line.split("\t").slice(1));
  for (const app of ["backend", "frontend"]) {
    const inApp = (file) => file.slice(app.length + 1);
    const renamed = new Map(renames.filter(([from]) => from.startsWith(`${app}/`)).map(([from, to]) => [inApp(from), inApp(to)]));
    const lint = `${app}/eslint-baseline.json`;
    const deps = `${app}/.dependency-cruiser-known-violations.json`;
    for (const entry of addedBaselineEntries(atBase(lint, {}), atHead(lint), renamed)) problems.push(`${lint} gained ${entry}`);
    for (const edge of addedKnownViolations(atBase(deps, []), atHead(deps))) problems.push(`${deps} gained ${edge}`);
  }
  const baseMigrations = git("ls-tree", "--name-only", `${base}:supabase/migrations`).split("\n").filter(Boolean);
  const headMigrations = readdirSync("supabase/migrations");
  for (const late of misorderedMigrations(baseMigrations, headMigrations)) problems.push(`supabase/migrations/${late}`);

  if (problems.length === 0) return;
  console.error(`Against ${base}:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  console.error(
    "\nGrandfather lists only shrink: fix the code instead of listing it. Rename a new migration to a timestamp after the newest one on the base branch.",
  );
  process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
