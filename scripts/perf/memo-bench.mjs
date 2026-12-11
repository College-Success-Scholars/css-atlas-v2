#!/usr/bin/env node
/**
 * Memo benchmark: times GET /api/memo against a real Supabase project.
 *
 * Starts the built backend (backend/dist) on a free port with a preload that
 * counts Supabase round-trips, signs in as $PERF_EMAIL, then for each week in
 * PERF_WEEKS sends one warm-up and N timed requests, one at a time.
 *
 * Read-only: GET requests only, and no service-role key is passed, so the
 * backend's usage upsert fails closed instead of writing.
 *
 * Env: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PERF_EMAIL, PERF_PASSWORD,
 *      PERF_PATH (endpoint to time, default /api/memo; any authed GET works),
 *      PERF_PROFILE (optional test-profile id to act as, for developer accounts),
 *      PERF_WEEKS (comma list of week_num; "current" = no week_num; default "current"),
 *      PERF_N (timed runs per week, default 7),
 *      PERF_CONCURRENCY (requests sent at once per run, default 1; production
 *      saw two memo loads at once).
 *
 * Output: a table, then one JSON line per week prefixed "PERF_RESULT ".
 * bodyHashes lists the distinct response bodies (sha256 prefix): a change that
 * keeps the memo identical keeps the hash.
 * cpuMs is the backend's CPU time per run (from /proc), so a run can be split
 * into time spent computing and time spent waiting on Supabase.
 * Run `npm run build -w @css-atlas/shared -w @css-atlas/backend` first.
 * Behind an HTTPS proxy (cloud sessions), start it with NODE_USE_ENV_PROXY=1.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") throw new Error(`Missing ${name}`);
  return value;
};

const SUPABASE_URL = env("SUPABASE_URL");
const SUPABASE_PUBLISHABLE_KEY = env("SUPABASE_PUBLISHABLE_KEY");
const N = Number(env("PERF_N", "7"));
const WEEKS = env("PERF_WEEKS", "current").split(",").map((w) => w.trim());
const PROFILE = process.env.PERF_PROFILE;
const CONCURRENCY = Number(env("PERF_CONCURRENCY", "1"));
const PATH = env("PERF_PATH", "/api/memo");
const CLOCK_TICKS_PER_MS = 100 / 1000;

function cpuMsOf(pid) {
  const fields = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1].split(" ");
  return (Number(fields[11]) + Number(fields[12])) / CLOCK_TICKS_PER_MS;
}

const repoRoot = new URL("../../", import.meta.url).pathname;
const fetchLog = join(mkdtempSync(join(tmpdir(), "memo-bench-")), "fetches.log");

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function signIn() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.auth.signInWithPassword({
    email: env("PERF_EMAIL"),
    password: env("PERF_PASSWORD"),
  });
  if (error) throw new Error(`Sign-in failed: ${error.message}`);
  return data.session.access_token;
}

async function startBackend(port) {
  const child = spawn(
    process.execPath,
    ["--import", join(repoRoot, "scripts/perf/count-supabase-fetch.mjs"), "dist/server.js"],
    {
      cwd: join(repoRoot, "backend"),
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NODE_EXTRA_CA_CERTS: process.env.NODE_EXTRA_CA_CERTS ?? "",
        HTTPS_PROXY: process.env.HTTPS_PROXY ?? "",
        NODE_USE_ENV_PROXY: process.env.HTTPS_PROXY ? "1" : "",
        PORT: String(port),
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        PERF_FETCH_LOG: fetchLog,
        ATLAS_SKIP_DB_CHECK: "1",
      },
      stdio: ["ignore", "ignore", "pipe"],
    },
  );
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`Backend exited:\n${stderr}`);
    try {
      if ((await fetch(`http://127.0.0.1:${port}/`)).ok) return child;
    } catch {
      /* not listening yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  child.kill();
  throw new Error(`Backend did not start:\n${stderr}`);
}

async function fetchMemo(port, token, week) {
  const query = week === "current" ? "" : `${PATH.includes("?") ? "&" : "?"}week_num=${week}`;
  const headers = { Authorization: `Bearer ${token}` };
  if (PROFILE) headers["x-dev-active-profile"] = PROFILE;
  const start = performance.now();
  const res = await fetch(`http://127.0.0.1:${port}${PATH}${query}`, { headers });
  const body = await res.text();
  const ms = performance.now() - start;
  // Request-time stamps differ on every call; leave them out so the hash tracks the data.
  const stable = body.replace(/"(loadedAt|asOf)":"[^"]*"/g, "");
  const bodyHash = createHash("sha256").update(stable).digest("hex").slice(0, 12);
  return { ok: res.ok, status: res.status, ms, bytes: body.length, bodyHash };
}

async function timeOnce(backend, port, token, week) {
  writeFileSync(fetchLog, "");
  const cpuBefore = cpuMsOf(backend.pid);
  const responses = await Promise.all(Array.from({ length: CONCURRENCY }, () => fetchMemo(port, token, week)));
  const cpuMs = (cpuMsOf(backend.pid) - cpuBefore) / CONCURRENCY;
  const calls = readFileSync(fetchLog, "utf8").split("\n").filter(Boolean).length / CONCURRENCY;
  const slowest = responses.reduce((a, b) => (b.ms > a.ms ? b : a));
  return { ...slowest, ok: responses.every((r) => r.ok), cpuMs, calls };
}

const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

const token = await signIn();
const port = await freePort();
const backend = await startBackend(port);
const results = [];
try {
  for (const week of WEEKS) {
    await timeOnce(backend, port, token, week);
    const runs = [];
    for (let i = 0; i < N; i++) runs.push(await timeOnce(backend, port, token, week));
    const good = runs.filter((r) => r.ok);
    const ms = good.map((r) => r.ms).sort((a, b) => a - b);
    const cpu = good.map((r) => r.cpuMs).sort((a, b) => a - b);
    results.push({
      week,
      n: N,
      concurrency: CONCURRENCY,
      errors: runs.length - good.length,
      statuses: [...new Set(runs.map((r) => r.status))],
      medianMs: ms.length ? Math.round(pct(ms, 0.5)) : null,
      minMs: ms.length ? Math.round(ms[0]) : null,
      maxMs: ms.length ? Math.round(ms.at(-1)) : null,
      cpuMs: cpu.length ? Math.round(pct(cpu, 0.5)) : null,
      supabaseCalls: good[0]?.calls ?? null,
      bodyHashes: [...new Set(good.map((r) => r.bodyHash))],
      bytes: good[0]?.bytes ?? null,
    });
  }
} finally {
  backend.kill();
}

console.table(results);
for (const r of results) console.log(`PERF_RESULT ${JSON.stringify(r)}`);
process.exitCode = results.some((r) => r.errors > 0) ? 1 : 0;
