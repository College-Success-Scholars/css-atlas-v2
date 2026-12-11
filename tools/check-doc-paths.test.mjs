/**
 * Proves check-doc-paths.mjs catches the dead pointers it was written for.
 * Run with `npm run test:scripts`.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { missingPaths } from "./check-doc-paths.mjs";

const repoRoot = new URL("..", import.meta.url).pathname;
const exists = (path) => existsSync(repoRoot + path);

// AGENTS.md at 9852189: docs/ had moved to docs-legacy/ in 52e8f43, so every pointer led nowhere.
const AGENTS_MD_AT_9852189 = `
Issues are tracked in this repository's GitHub Issues. See \`docs/agents/issue-tracker.md\`.
To check whether open alerts still match the tree, use the project skill \`.cursor/skills/scan-architecture-alerts/\`.
The codebase has a specfic structure to follow. See \`docs/agents/codebase-notes.md\`
Patterns that need judgement are banned outright. Read \`docs/dev/guardrails.md\` before writing code.
Reference implementation: \`shared/contracts/attendance.ts\` + \`backend/src/controllers/attendance-week.controller.ts\`.
`;

test("flags every dead pointer in AGENTS.md as it was at 9852189, and only those", () => {
  assert.deepEqual(missingPaths(AGENTS_MD_AT_9852189, exists), [
    "docs/agents/issue-tracker.md",
    ".cursor/skills/scan-architecture-alerts/",
    "docs/agents/codebase-notes.md",
    "docs/dev/guardrails.md",
  ]);
});

test("ignores URLs, package specifiers, globs, placeholders and prose with a slash", () => {
  const text = [
    "https://fumadocs.dev/docs/next/markdown.md",
    "import from @css-atlas/shared/contracts/x.ts",
    "`shared/contracts/<domain>.ts`",
    "`scripts/docs-*.mjs`",
    "the frontend/backend split",
  ].join("\n");
  assert.deepEqual(missingPaths(text, () => false), []);
});

test("reads the target of a markdown link, not the link text glued to it", () => {
  assert.deepEqual(missingPaths("[scripts/control.py](scripts/control.py)", () => false), ["scripts/control.py"]);
});
