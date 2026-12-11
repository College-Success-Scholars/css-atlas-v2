#!/usr/bin/env node
/**
 * Fails when tracked text names a repo path that does not exist, and when the
 * always-loaded agent instructions outgrow their budget.
 *
 *   node tools/check-doc-paths.mjs
 *
 * A moved or deleted file leaves pointers to it in docs, comments and agent
 * instructions; agents then follow them to nothing (AGENTS.md pointed at six
 * missing docs after docs/ moved to docs-legacy/ in 52e8f43).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

/** Always-loaded instructions (CLAUDE.md imports AGENTS.md). Anything longer belongs in a check. */
export const ROOT_INSTRUCTIONS_BUDGET = 2048;

const ROOTS = ["backend", "frontend", "shared", "scripts", "tools", "supabase", "docs", "docs-legacy", ".agents", ".claude", ".cursor", ".github", ".railway"];
const PATH = new RegExp(String.raw`(?<![\w./:@~-])(?:${ROOTS.map((r) => r.replace(".", "\\.")).join("|")})/[\w./()[\]-]*[\w)\]/]`, "g");
/** Text written for agents and readers: docs, skills, CI and issue templates, lint config. ADRs record the past and test fixtures quote it, so both may name what is gone. */
const SCANNED = /\.mdx?$|^\.(agents|claude|github)\/|eslint\.config\.mjs$|\.dependency-cruiser\.cjs$|^tools\//;
const NOT_SCANNED = /^docs-legacy\/adr\/|\.test\.mjs$/;
/** Named on purpose as things the stack does not have. */
const ABSENT_BY_DESIGN = new Set(["supabase/functions/"]);

/** Repo paths named in `text` that `exists` rejects. Globs and placeholders are not paths. */
export function missingPaths(text, exists) {
  const found = new Set();
  for (const { 0: match, index } of text.matchAll(PATH)) {
    if (/[<*{$]/.test(text[index + match.length] ?? "")) continue;
    const path = match.split("](")[0].replace(/[.)]+$/, "");
    // Only file names (with an extension) and directories (ending in "/") count; "frontend/backend" is prose.
    if (!/\.\w+$|\/$/.test(path) || /[*<>{}$]|\.\.\./.test(path)) continue;
    if (!exists(path)) found.add(path);
  }
  return [...found];
}

function main() {
  // Skills installed from upstream (skills-lock.json) describe generic layouts, not this repo.
  const vendored = existsSync("skills-lock.json")
    ? Object.keys(JSON.parse(readFileSync("skills-lock.json", "utf8")).skills).map((name) => `.agents/skills/${name}/`)
    : [];
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter((f) => SCANNED.test(f) && !NOT_SCANNED.test(f) && !vendored.some((dir) => f.startsWith(dir)));
  const ignored = (path) => {
    try {
      execFileSync("git", ["check-ignore", "-q", path]);
      return true;
    } catch {
      return false;
    }
  };
  const problems = [];
  for (const file of files) {
    const exists = (path) => ABSENT_BY_DESIGN.has(path) || existsSync(path) || existsSync(join(dirname(file), path)) || ignored(path);
    for (const path of missingPaths(readFileSync(file, "utf8"), exists)) problems.push(`${file}: ${path} does not exist`);
  }
  const rootBytes = statSync("AGENTS.md").size;
  if (rootBytes > ROOT_INSTRUCTIONS_BUDGET) {
    problems.push(
      `AGENTS.md is ${rootBytes} bytes, over its ${ROOT_INSTRUCTIONS_BUDGET}-byte budget. Turn a rule into a lint, type or test instead of adding prose.`,
    );
  }
  if (problems.length === 0) return;
  console.error(problems.join("\n"));
  console.error("\nPoint at the file's new path, or delete the reference with the file.");
  process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
