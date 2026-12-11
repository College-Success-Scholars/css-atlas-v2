#!/usr/bin/env node
/**
 * Page benchmark: times dashboard pages served by the built Next app against
 * the built backend and a real Supabase project, the way a signed-in browser
 * gets them.
 *
 * Starts backend/dist and `next start` (frontend/.next) on free ports, signs
 * in as $PERF_EMAIL through @supabase/ssr so the auth cookies match what the
 * browser holds, then for each page sends one warm-up and N timed requests,
 * one at a time. Each is a full HTML load (first visit or reload). A sidebar
 * click renders the same page without the dashboard layout, so it is no slower.
 * Time is until the whole response has arrived, so streamed sections count.
 *
 * Read-only: GET requests only, and no service-role key is passed.
 *
 * Env: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PERF_EMAIL, PERF_PASSWORD,
 *      PERF_PROFILE (optional test-profile id to act as, for developer accounts),
 *      PERF_PAGES (comma list of paths, default "/dashboard,/dashboard/personal,/dashboard/mentee,/dashboard/memo"),
 *      PERF_N (timed runs per page, default 7).
 *
 * Output: a table, then one JSON line per page prefixed "PAGE_RESULT ".
 * Build first: `npm run build -w @css-atlas/shared -w @css-atlas/backend` and
 * `npm run build -w @css-atlas/frontend` with the same NEXT_PUBLIC_* values.
 * Behind an HTTPS proxy (cloud sessions) both servers get NODE_USE_ENV_PROXY=1.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join } from "node:path";

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") throw new Error(`Missing ${name}`);
  return value;
};

const SUPABASE_URL = env("SUPABASE_URL");
const SUPABASE_PUBLISHABLE_KEY = env("SUPABASE_PUBLISHABLE_KEY");
const N = Number(env("PERF_N", "7"));
const PAGES = env("PERF_PAGES", "/dashboard,/dashboard/personal,/dashboard/mentee,/dashboard/memo")
  .split(",")
  .map((p) => p.trim());
const PROFILE = process.env.PERF_PROFILE;

const repoRoot = new URL("../../", import.meta.url).pathname;
const { createServerClient } = createRequire(join(repoRoot, "frontend/package.json"))("@supabase/ssr");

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

/** Signs in the way the app does and returns the Cookie header the browser would send. */
async function signInCookie() {
  const jar = new Map();
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))),
    },
  });
  const { error } = await supabase.auth.signInWithPassword({
    email: env("PERF_EMAIL"),
    password: env("PERF_PASSWORD"),
  });
  if (error) throw new Error(`Sign-in failed: ${error.message}`);
  if (PROFILE) jar.set("dev-active-profile", PROFILE);
  return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
}

const proxyEnv = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  NODE_EXTRA_CA_CERTS: process.env.NODE_EXTRA_CA_CERTS ?? "",
  HTTPS_PROXY: process.env.HTTPS_PROXY ?? "",
  NO_PROXY: "127.0.0.1,localhost",
  NODE_USE_ENV_PROXY: process.env.HTTPS_PROXY ? "1" : "",
};

async function waitFor(child, url, name) {
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) throw new Error(`${name} exited:\n${stderr}`);
    try {
      await fetch(url, { redirect: "manual" });
      return child;
    } catch {
      /* not listening yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  child.kill();
  throw new Error(`${name} did not start:\n${stderr}`);
}

async function startBackend(port) {
  const child = spawn(process.execPath, ["dist/server.js"], {
    cwd: join(repoRoot, "backend"),
    env: { ...proxyEnv, PORT: String(port), SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, ATLAS_SKIP_DB_CHECK: "1" },
    stdio: ["ignore", "ignore", "pipe"],
  });
  return waitFor(child, `http://127.0.0.1:${port}/`, "Backend");
}

async function startFrontend(port, backendPort) {
  const backendUrl = `http://127.0.0.1:${backendPort}`;
  const child = spawn(process.execPath, [join(repoRoot, "node_modules/next/dist/bin/next"), "start", "-p", String(port)], {
    cwd: join(repoRoot, "frontend"),
    env: {
      ...proxyEnv,
      BACKEND_URL: backendUrl,
      NEXT_PUBLIC_BACKEND_URL: backendUrl,
      NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: SUPABASE_PUBLISHABLE_KEY,
    },
    stdio: ["ignore", "ignore", "pipe"],
  });
  return waitFor(child, `http://127.0.0.1:${port}/`, "Frontend");
}

async function timeOnce(port, cookie, page) {
  const start = performance.now();
  const res = await fetch(`http://127.0.0.1:${port}${page}`, { headers: { cookie }, redirect: "manual" });
  const body = await res.text();
  return { ok: res.status === 200, status: res.status, ms: performance.now() - start, bytes: body.length };
}

const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

const cookie = await signInCookie();
const backendPort = await freePort();
const frontendPort = await freePort();
const backend = await startBackend(backendPort);
const results = [];
let frontend;
try {
  frontend = await startFrontend(frontendPort, backendPort);
  for (const page of PAGES) {
    await timeOnce(frontendPort, cookie, page);
    const runs = [];
    for (let i = 0; i < N; i++) runs.push(await timeOnce(frontendPort, cookie, page));
    const good = runs.filter((r) => r.ok);
    const ms = good.map((r) => r.ms).sort((a, b) => a - b);
    results.push({
      page,
      n: N,
      errors: runs.length - good.length,
      statuses: [...new Set(runs.map((r) => r.status))],
      medianMs: ms.length ? Math.round(pct(ms, 0.5)) : null,
      minMs: ms.length ? Math.round(ms[0]) : null,
      maxMs: ms.length ? Math.round(ms.at(-1)) : null,
      bytes: good[0]?.bytes ?? null,
    });
  }
} finally {
  frontend?.kill();
  backend.kill();
}

console.table(results);
for (const r of results) console.log(`PAGE_RESULT ${JSON.stringify(r)}`);
process.exitCode = results.some((r) => r.errors > 0) ? 1 : 0;
