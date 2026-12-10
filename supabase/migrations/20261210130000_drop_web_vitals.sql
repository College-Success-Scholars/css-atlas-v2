-- Sentry now measures page loads, page switches and Web Vitals (see
-- docs-legacy/dev/performance-measurement.md), so the homemade intake added in
-- 20261208120000_performance_metrics.sql goes away. app_usage_daily and
-- perf_slow_queries() stay: Sentry does not cover them.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review. Drops the samples collected so far (a handful).

DROP FUNCTION IF EXISTS "public"."perf_web_vitals_p75"(timestamp with time zone);
DROP TABLE IF EXISTS "public"."web_vitals";
