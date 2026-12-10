# Performance measurement

How CSS Atlas measures its own health, speed and use, and the targets (SLOs) each number is held to.

Real-user numbers always vary. What makes them comparable is that every metric has one fixed formula (counts and percentiles, never averages), and the lab test (Lighthouse) runs the same pages, the same number of times, on every PR.

## Where each number lives

| Area | Framework | Metric | Where |
| --- | --- | --- | --- |
| First page load | Core Web Vitals (web.dev) | LCP, INP, CLS, FCP, TTFB at p75, per page | Sentry → Insights → Frontend (Web Vitals) |
| Page switches | | Duration of every App Router navigation (sidebar links, memo weeks, back/forward), per page | Sentry → Insights → Frontend, `navigation` operations |
| API | RED, Four Golden Signals | Throughput, failure rate, p50/p95/p99 per Express route | Sentry → Insights → Backend |
| Where the time goes | Tracing | One trace from the click, through Next.js, Express and each Supabase call | Sentry → Traces |
| Errors | | Browser, Next.js server and Express errors | Sentry → Issues |
| Database | USE, pg_stat_statements | Slowest statements by total time, with calls, mean and max | `/dev/performance` |
| Usage | HEART (Rodden, Hutchinson, Fu) | Adoption (weekly active ÷ enrolled), engagement (DAU ÷ MAU), weekly retention | `/dev/performance` |
| Task success | HEART | Mentee check-in forms (MCF) submitted ÷ owed, per campus week | `/dev/performance` |
| Lab | Lighthouse | LCP, CLS, TBT, performance and accessibility scores, median of 3 runs on `/` and `/auth/login` | PR check "Lighthouse (public pages)" |

"Active" means at least one signed-in API call that day (America/New_York). Every HEART number is a ratio per active user or per owed form, so it stays comparable as the roster changes.

## SLO targets

| SLO | Target | Measured in |
| --- | --- | --- |
| API availability | 99.5% of requests are not 5xx | Sentry (backend failure rate) |
| API latency | p95 ≤ 500 ms, PDF exports excluded | Sentry (backend p95) |
| LCP / INP / CLS | p75 ≤ 2.5 s / 200 ms / 0.1 | Sentry (Web Vitals) |
| Page switch | p75 ≤ 1 s | Sentry (`navigation` p75) |
| MCF completion | ≥ 90% per campus week | `/dev/performance` (`SLO` in `shared/contracts/metrics.ts`) |

1 s is about the limit before a switch feels like waiting. 99.5% at ~50 users and one replica is about 3.6 hours of full outage a month. Set Sentry alerts on these targets once a few weeks of baseline exist. Adoption, engagement and retention get targets after the same baseline.

## Sentry setup

- **Frontend**: `instrumentation-client.ts` (browser: page loads, page switches through `onRouterTransitionStart`, errors), `sentry.server.config.ts` + `instrumentation.ts` (Next.js server), `withSentryConfig` in `next.config.ts`. Browser events go through our own server (`tunnel: true` + `serveTunnelIntegration`), so ad blockers and campus networks can't drop them.
- **Backend**: `backend/src/instrument.ts`, loaded with `node --import` before the app (the `start` script and `Dockerfile.backend`). `Sentry.setupExpressErrorHandler` reports errors before our JSON error handler.
- **Sampling**: every request is traced (`tracesSampleRate: 1.0`). At ~50 users the volume is small, and sampling would hide the slow tail.
- **Student data**: Sentry gets timings, route patterns, status codes and stack traces only. `dataCollection` turns off user details, cookies, headers, bodies, query strings, database rows and local variables. `satisfies ExhaustiveDataCollection` fails the build when an SDK update adds a new kind of data. Session Replay is not enabled, because it would record screens of student records.
- **Environment variables**: backend `SENTRY_DSN` and `SENTRY_ENVIRONMENT` (`production` or `staging`); frontend build `SENTRY_AUTH_TOKEN` for source maps (optional: without it, stack traces are minified). Sentry org `css-atlas`, projects `css-atlas-frontend` and `css-atlas-server`. The frontend DSN is public and lives in `frontend/sentry.shared.ts`.

## Our own pieces

- **Slow queries.** `perf_slow_queries()` reads `extensions.pg_stat_statements`. It returns normalized SQL only; pg_stat_statements never stores parameter values. Granted to `service_role` only.
- **Usage.** The auth middleware writes one `app_usage_daily` row per signed-in user per day. RLS is on with no client policies.
- **Lighthouse.** `.github/workflows/lighthouse.yml` runs `@lhci/cli` against `.lighthouserc.json`. Thresholds warn and never block a merge. Reports stay in the workflow's artifacts.

## Not built yet

1. **Scripted journeys behind the login**: Playwright against staging with a test team leader (open the memo, flip 3 weeks, Personal → Mentees → Memo → Personal; 5 runs, medians). Needs a staging test account and its password as a GitHub secret.
2. **Supabase Metrics API** (connection pool, CPU, IO) in Grafana Cloud.
3. **DORA metrics**, Supabase Advisors and RLS coverage, cost per active user.
