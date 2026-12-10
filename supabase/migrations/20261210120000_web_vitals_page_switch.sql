-- Allow page-switch samples (NAV) in web_vitals: the time from an in-app
-- navigation starting to the new page showing with no loading skeleton.
-- See frontend/lib/page-switch-timer.ts and docs-legacy/dev/performance-measurement.md.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review.

ALTER TABLE "public"."web_vitals" DROP CONSTRAINT IF EXISTS "web_vitals_name_check";
ALTER TABLE "public"."web_vitals"
  ADD CONSTRAINT "web_vitals_name_check" CHECK ("name" IN ('LCP', 'INP', 'CLS', 'FCP', 'TTFB', 'NAV'));
