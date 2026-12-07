-- Track record seed: where CSS scholars placed in Summer 2026, from the
-- Opportunity Recap Form. Organization names only (no people, titles or
-- contacts). One row per placement, so an org two scholars joined counts twice.
-- Feeds opportunity_track_record(), the +4 "CSS scholars got in before" signal.
--
-- Run once, after 20261207120000_opportunity_relevance.sql is applied:
--   psql "$DATABASE_URL" -f scripts/seed/opportunity-outcomes-recap-2026.sql
-- Safe to re-run: it skips when recap_form rows for 2026 already exist.

INSERT INTO public.opportunity_outcomes (organization, year, outcome, source)
SELECT organization, 2026, 'accepted', 'recap_form'
FROM (VALUES
  ('University of Maryland Office of Student Orientation and Transition'),
  ('University of Maryland Office of Student Orientation and Transition'),
  ('University of Maryland'),
  ('Bethesda Today'),
  ('Salesforce'),
  ('Nagoya University'),
  ('Boland'),
  ('Metro Transit Solutions'),
  ('Atlantic Design Group'),
  ('University of Florida'),
  ('Capital One'),
  ('Northrop Grumman'),
  ('Clark Construction'),
  ('State''s Attorney''s Office'),
  ('PCC Construction Components'),
  ('Volvo'),
  ('DC Department of Parks and Recreation'),
  ('DC Department of Transportation'),
  ('World Financial Literacy Campaign')
) AS seed(organization)
WHERE NOT EXISTS (
  SELECT 1 FROM public.opportunity_outcomes WHERE source = 'recap_form' AND year = 2026
);
