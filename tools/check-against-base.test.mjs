/**
 * Proves check-against-base.mjs catches what it is for, using real history.
 * Run with `npm run test:scripts`.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { addedBaselineEntries, addedKnownViolations, misorderedMigrations } from "./check-against-base.mjs";

test("flags the opportunities migration that sorted before tutoring, already applied to production (fixed in 9c7f34b)", () => {
  const develop = ["20261204120000_tl_assignments.sql", "20261205120000_tutoring.sql"];
  const branch = [...develop, "20261205000000_career_opportunities.sql"];
  assert.deepEqual(misorderedMigrations(develop, branch), [
    "20261205000000_career_opportunities.sql sorts before 20261205120000_tutoring.sql",
  ]);
  assert.deepEqual(misorderedMigrations(develop, [...develop, "20261205200000_career_opportunities.sql"]), []);
});

test("flags a file added to an existing rule's grandfather list", () => {
  const base = { "atlas/no-use-effect": ["app/dev/page.tsx"] };
  const head = { "atlas/no-use-effect": ["app/dev/page.tsx", "components/new-widget.tsx"] };
  assert.deepEqual(addedBaselineEntries(base, head), ["atlas/no-use-effect: components/new-widget.tsx"]);
});

test("lets a new rule grandfather today's violations, and a shrinking list pass", () => {
  assert.deepEqual(addedBaselineEntries({}, { "atlas/no-per-call-intl": ["lib/format.ts"] }), []);
  assert.deepEqual(addedBaselineEntries({ "atlas/no-enum": ["a.ts", "b.ts"] }, { "atlas/no-enum": ["a.ts"] }), []);
});

test("follows a renamed file, as when e909bb8 moved the tutoring reports page", () => {
  const base = { "atlas/no-use-effect": ["app/dashboard/teams/_components/teams-tutoring-client.tsx"] };
  const head = { "atlas/no-use-effect": ["app/dashboard/tutoring/_components/reports-client.tsx"] };
  const renamed = new Map([
    ["app/dashboard/teams/_components/teams-tutoring-client.tsx", "app/dashboard/tutoring/_components/reports-client.tsx"],
  ]);
  assert.deepEqual(addedBaselineEntries(base, head, renamed), []);
  assert.equal(addedBaselineEntries(base, head).length, 1);
});

test("flags an import edge added to the known violations", () => {
  const edge = (from, to) => ({ from, to, rule: { name: "no-upward-imports" } });
  const base = [edge("lib/a.ts", "app/b.tsx")];
  assert.deepEqual(addedKnownViolations(base, [...base, edge("lib/c.ts", "app/d.tsx")]), [
    "no-upward-imports: lib/c.ts -> app/d.tsx",
  ]);
  assert.deepEqual(addedKnownViolations(base, []), []);
});
