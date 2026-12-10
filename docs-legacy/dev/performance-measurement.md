# Performance measurement

How CSS Atlas measures its own health, speed and use, and the targets (SLOs) each number is held to. The numbers live on the developer page **Dev Tools → Performance** (`/dev/performance`), and Lighthouse runs on every pull request.

Real-user numbers always vary. What makes them repeatable is that:

1. every metric has one fixed formula, written below (counts and percentiles, never averages), and
2. the lab test (Lighthouse) runs the same pages, the same number of times, on every PR.

## What is measured

| Area | Framework | Metric | Formula | Where |
| --- | --- | --- | --- | --- |
| API | RED (Tom Wilkie), Four Golden Signals (Google SRE ch. 6) | Rate | requests in window ÷ window minutes | `/dev/performance`, per route |
| API | RED | Errors | 5xx responses ÷ requests | same |
| API | RED | Duration | nearest-rank p50, p95, p99 of response time | same |
| Browser | Core Web Vitals (web.dev) | LCP, INP, CLS (plus FCP, TTFB) | `percentile_cont(0.75)` over real signed-in visits, last 28 days | `/dev/performance`, overall and per route |
| Browser | Page switch (ours) | NAV: time from an in-app navigation starting (sidebar link, memo week, back/forward) until the new page has rendered with no loading skeleton | `percentile_cont(0.75)`, last 28 days, by destination route | `/dev/performance`, row "Page switch" |
| Browser (lab) | Lighthouse | LCP, CLS, TBT, performance and accessibility scores | median of 3 runs on `/` and `/auth/login` | PR check "Lighthouse (public pages)", job summary and artifact |
| Database | USE (Brendan Gregg), pg_stat_statements | Slowest statements | top 15 by total execution time, with calls, mean and max | `/dev/performance` |
| Usage | HEART (Rodden, Hutchinson, Fu) | Adoption | weekly active users ÷ enrolled roster | `/dev/performance` |
| Usage | HEART | Engagement | DAU ÷ MAU (28 days) | same |
| Usage | HEART | Retention | users active last week who were active again this week ÷ users active last week | same |
| Usage | HEART | Task success | mentee check-in forms (MCF) submitted ÷ MCFs owed, per campus week (the weekly memo's own counting) | same, last 4 weeks |

"Active" means at least one signed-in API call that day (America/New_York). Every HEART number is a ratio per active user or per owed form, never a raw total, so it stays comparable as the roster grows or shrinks.

## SLO targets

The targets are defined once in `shared/contracts/metrics.ts` (`SLO`), and the page marks each number "met" or "missed".

| SLO | Target | Why this number |
| --- | --- | --- |
| API availability | 99.5% of requests are not 5xx | ~50 users and one replica: a 0.5% error budget is about 3.6 hours of full outage a month. |
| API latency | p95 ≤ 500 ms, PDF exports excluded | Pages make several API calls; 500 ms each keeps a page under LCP's 2.5 s. PDF exports render in Chromium and are tracked separately. |
| LCP | p75 ≤ 2.5 s | web.dev "good" threshold. |
| INP | p75 ≤ 200 ms | web.dev "good" threshold. |
| CLS | p75 ≤ 0.1 | web.dev "good" threshold. |
| Page switch (NAV) | p75 ≤ 1 s | About the limit for keeping a user's flow of thought (Nielsen's 1-second limit). Anything slower feels like waiting. |
| MCF completion | ≥ 90% per campus week | Matches the weekly memo's "mentees OK" bar. |

Adoption, engagement and retention have no target yet. Collect a few weeks first, then set targets from the baseline.

Combined statement: **99.5% of API requests succeed, and 95% of them in under 500 ms; 75% of signed-in page views meet all three Core Web Vitals.**

## How it works

- **RED.** `backend/src/middleware/request-logger.ts` records every finished request under its Express route pattern (`/api/users/:uid`, never the raw URL) in `backend/src/utils/request-metrics.ts`. Counts are in memory, keep the last 5,000 requests per route, and reset on deploy. That is enough to check a release. For history, use Railway's own service metrics (CPU, memory, network).
- **Web Vitals.** `components/metrics/web-vitals-reporter.tsx` (mounted in the root layout) uses `useReportWebVitals`, batches samples and sends them with `navigator.sendBeacon` to the same-origin `/api/vitals` route, which forwards them to `POST /api/metrics/web-vitals`. Only signed-in visits are stored. A sample is the metric name, value, rating and route pattern (ids become `:id`); no user id is kept. Samples older than 90 days are pruned.
- **Page switches.** Core Web Vitals only describe a tab's first load, so moving between dashboard pages was invisible to them. `instrumentation-client.ts` hooks `onRouterTransitionStart`, and `lib/page-switch-timer.ts` checks every animation frame until React has committed a new pathname or query (`hooks/use-route-commits.ts`) and no `[data-slot="skeleton"]` element is left (the shared `Skeleton` component). Switches still loading after 30 s are recorded as 30 s. A newer navigation cancels the timing of an older one, and a switch in a hidden tab is dropped. Pages that show loading some other way (a spinner, "Loading…" text) should use `Skeleton`, or the timer stops too early. Soft-navigation Web Vitals, which only some Chrome versions send, are ignored so Web Vitals stay first-load only.
- **Slow queries.** `perf_slow_queries()` reads `extensions.pg_stat_statements` (on by default in Supabase). It returns normalized SQL only: pg_stat_statements never stores parameter values.
- **Usage.** The auth middleware writes one `app_usage_daily` row per signed-in user per day.
- **Lighthouse.** `.github/workflows/lighthouse.yml` builds the frontend with placeholder Supabase settings and runs `@lhci/cli` against `.lighthouserc.json`. Thresholds warn and never block a merge. Reports stay in the workflow's artifacts and are not uploaded to a third-party server.

All new tables have RLS on with no client policies, and the two functions are granted to `service_role` only.

## Setup

1. Apply `supabase/migrations/20261208120000_performance_metrics.sql` to staging, then production (`npm run push:staging`, then `npm run push:prod`).
2. Make sure the Railway **backend** service has `SUPABASE_SERVICE_ROLE_KEY` (now declared in `.railway/railway.ts`). Run `npx railway config plan` for both environments.

Until the migration is applied, the page still shows API health and says which sections could not load.

## Not built yet (next steps, in order of value)

1. **Supabase Metrics API in Grafana.** Supabase serves ~200 Prometheus series at `https://<project-ref>.supabase.co/customer/v1/privileged/metrics` (HTTP Basic Auth, user `service_role`, password a secret API key `sb_secret_...`). Grafana Cloud's free tier has a Supabase connection that scrapes it every minute and includes a ready dashboard. This is setup in Grafana, not code. It covers USE for the database: connection-pool use, CPU, IO and disk.
2. **Persisted RED and alerting.** Export the request counts as Prometheus histograms (or OpenTelemetry) to the same Grafana, so SLOs can be computed over 28 days and alert on error-budget burn.
3. **Tracing.** Next.js has OpenTelemetry built in (`instrumentation.ts`); add the Node SDK to Express and send both to one backend so a request can be followed from the browser to the database.
4. **k6 load test** with a fixed script against staging on each release.
5. **DORA metrics** (deployment frequency, lead time, change failure rate, recovery time, rework rate) from GitHub and Railway deploy history.
6. **Security**: Supabase Advisors warnings, RLS coverage per table, auth failure rate (401s are already in the RED table per route).
7. **Cost per active user**: monthly Railway + Supabase bill ÷ MAU.

Steps 1 to 3 send operational data to a third party (Grafana Labs). Decide that before turning them on.
