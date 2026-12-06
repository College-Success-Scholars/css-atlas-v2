import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parseMigrationList, projectRefFromUrl } from "./check-db-migrations.mjs";

// Real `supabase migration list --linked` output from 2026-12-05: one migration
// applied from another branch, one on this branch not applied yet.
const DRIFTED = `
   Local            | Remote           | Time (UTC)
  ------------------|------------------|-----------------------
   \`20261204160000\` | \`20261204160000\` | \`2026-12-04 16:00:00\`
   \` \`              | \`20261205120000\` | \`2026-12-05 12:00:00\`
   \`20261205200000\` | \` \`              | \`2026-12-05 20:00:00\`
`;

test("finds unapplied and remote-only migrations", () => {
  assert.deepEqual(parseMigrationList(DRIFTED), {
    localOnly: ["20261205200000"],
    remoteOnly: ["20261205120000"],
    rows: 3,
  });
});

test("an in-step database has neither", () => {
  const inStep = "  Local | Remote | Time\n  `20261204160000` | `20261204160000` | `2026-12-04 16:00:00`\n";
  assert.deepEqual(parseMigrationList(inStep), { localOnly: [], remoteOnly: [], rows: 1 });
});

test("reads the project ref from a Supabase URL", () => {
  assert.equal(projectRefFromUrl("https://qclgoapaleomceugftre.supabase.co"), "qclgoapaleomceugftre");
  assert.equal(projectRefFromUrl('"https://abc123.supabase.co/"'), "abc123");
  assert.equal(projectRefFromUrl("http://127.0.0.1:54321"), null);
});

/** Run the real script with a stub `supabase` that prints `listOutput`. */
function runCli(listOutput) {
  const script = fileURLToPath(new URL("./check-db-migrations.mjs", import.meta.url));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "db-check-"));
  fs.mkdirSync(path.join(root, "scripts"));
  fs.mkdirSync(path.join(root, "supabase/.temp"), { recursive: true });
  fs.copyFileSync(script, path.join(root, "scripts/check-db-migrations.mjs"));
  fs.writeFileSync(path.join(root, "supabase/.temp/project-ref"), "testref\n");
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "supabase"), `#!/bin/sh\ncat <<'OUT'\n${listOutput}\nOUT\n`, { mode: 0o755 });
  return spawnSync("node", [path.join(root, "scripts/check-db-migrations.mjs")], {
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, ATLAS_SKIP_DB_CHECK: "" },
    encoding: "utf8",
  });
}

test("fails when the database lacks a migration, and still flags the remote-only one", () => {
  const result = runCli(DRIFTED);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Not applied to the database: 20261205200000/);
  assert.match(result.stderr, /checkout lacks: 20261205120000/);
  assert.match(result.stderr, /Do NOT run `supabase migration repair --status reverted`/);
});

test("only warns when the database is ahead (a migration merged on another branch)", () => {
  const ahead = `
   \`20261204160000\` | \`20261204160000\` | \`2026-12-04 16:00:00\`
   \` \`              | \`20261205120000\` | \`2026-12-05 12:00:00\`
`;
  const result = runCli(ahead);
  assert.equal(result.status, 0);
  assert.match(result.stderr, /checkout lacks: 20261205120000/);
});

test("passes when in step", () => {
  const result = runCli("   `20261204160000` | `20261204160000` | `2026-12-04 16:00:00`\n");
  assert.equal(result.status, 0);
  assert.match(result.stdout, /has every migration/);
});
