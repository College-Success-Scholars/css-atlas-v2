-- Performance measurement (see docs-legacy/dev/performance-measurement.md).
--
-- web_vitals         one row per Core Web Vitals sample from a real visit.
--                    No user id: only the metric, the page route pattern, and when.
-- app_usage_daily    one row per signed-in user per day they used Atlas.
--                    The denominator for every HEART ratio (per active user).
--
-- perf_web_vitals_p75(since)  p75 per metric, overall and per route.
-- perf_slow_queries(limit)    top statements from pg_stat_statements by total time.
--
-- The backend reads and writes all of this with the service role. RLS is on
-- with no client policies, and the functions are granted to service_role only.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review.

CREATE TABLE IF NOT EXISTS "public"."web_vitals" (
  "id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  "name" "text" NOT NULL,
  "value" double precision NOT NULL,
  "rating" "text",
  "route" "text" NOT NULL,
  CONSTRAINT "web_vitals_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "web_vitals_name_check" CHECK ("name" IN ('LCP', 'INP', 'CLS', 'FCP', 'TTFB')),
  CONSTRAINT "web_vitals_value_check" CHECK ("value" >= 0),
  CONSTRAINT "web_vitals_route_check" CHECK (length("route") BETWEEN 1 AND 200)
);

ALTER TABLE "public"."web_vitals" OWNER TO "postgres";
ALTER TABLE "public"."web_vitals" ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS "web_vitals_created_at_idx" ON "public"."web_vitals" ("created_at");

COMMENT ON TABLE "public"."web_vitals" IS
  'Real-user Core Web Vitals samples sent by the frontend (useReportWebVitals). Anonymous: route is a pattern such as /dashboard/mentee/:id.';

CREATE TABLE IF NOT EXISTS "public"."app_usage_daily" (
  "user_id" "uuid" NOT NULL,
  "day" "date" NOT NULL,
  CONSTRAINT "app_usage_daily_pkey" PRIMARY KEY ("user_id", "day"),
  CONSTRAINT "app_usage_daily_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE
);

ALTER TABLE "public"."app_usage_daily" OWNER TO "postgres";
ALTER TABLE "public"."app_usage_daily" ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS "app_usage_daily_day_idx" ON "public"."app_usage_daily" ("day");

COMMENT ON TABLE "public"."app_usage_daily" IS
  'Days (America/New_York) on which each signed-in user made at least one authenticated API call. Feeds active-user counts and retention.';

CREATE OR REPLACE FUNCTION "public"."perf_web_vitals_p75"("p_since" timestamp with time zone)
RETURNS TABLE ("name" "text", "route" "text", "p75" double precision, "samples" bigint)
LANGUAGE "sql" STABLE
SET "search_path" TO ''
AS $$
  SELECT v.name,
         v.route,
         percentile_cont(0.75) WITHIN GROUP (ORDER BY v.value) AS p75,
         count(*) AS samples
  FROM public.web_vitals v
  WHERE v.created_at >= p_since
  GROUP BY GROUPING SETS ((v.name), (v.name, v.route))
  ORDER BY v.name, v.route NULLS FIRST;
$$;

ALTER FUNCTION "public"."perf_web_vitals_p75"(timestamp with time zone) OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."perf_web_vitals_p75"(timestamp with time zone) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."perf_web_vitals_p75"(timestamp with time zone) TO "service_role";

-- SECURITY DEFINER so the service role can read every role's statements
-- (the postgres owner has pg_read_all_stats). Returns normalized query text
-- only; pg_stat_statements never stores parameter values.
CREATE OR REPLACE FUNCTION "public"."perf_slow_queries"("p_limit" integer DEFAULT 20)
RETURNS TABLE (
  "query" "text",
  "calls" bigint,
  "total_ms" double precision,
  "mean_ms" double precision,
  "max_ms" double precision,
  "rows" bigint
)
LANGUAGE "sql" STABLE SECURITY DEFINER
SET "search_path" TO ''
AS $$
  SELECT left(s.query, 500),
         s.calls,
         s.total_exec_time,
         s.mean_exec_time,
         s.max_exec_time,
         s.rows
  FROM extensions.pg_stat_statements s
  WHERE s.dbid = (SELECT oid FROM pg_catalog.pg_database WHERE datname = pg_catalog.current_database())
  ORDER BY s.total_exec_time DESC
  LIMIT least(greatest(p_limit, 1), 100);
$$;

ALTER FUNCTION "public"."perf_slow_queries"(integer) OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."perf_slow_queries"(integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."perf_slow_queries"(integer) TO "service_role";
