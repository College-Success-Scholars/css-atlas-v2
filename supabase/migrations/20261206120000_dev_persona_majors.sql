-- Developer test personas carry their own majors, so a developer can preview
-- the app (the Opportunities board opens on the viewer's field) as a scholar
-- in any field. Adds one scholar persona per field from shared/fields.ts.
--
-- A persona's majors replace the developer's own while acting as it. Empty =
-- no major. The field personas use placeholder roster uids, so pages that
-- load a scholar's own records show them empty.

ALTER TABLE "public"."dev_test_profiles"
  ADD COLUMN IF NOT EXISTS "majors" "text"[] DEFAULT '{}'::"text"[] NOT NULL;

INSERT INTO "public"."dev_test_profiles" ("label", "roster_uid", "program_role", "app_role", "first_name", "last_name", "majors")
SELECT v.label, v.roster_uid, 'Scholar', NULL, 'Preview', v.last_name, v.majors
FROM (VALUES
  ('Scholar · Computing & Data', 'preview-computing', 'Computing', ARRAY['Computer Science']),
  ('Scholar · Engineering', 'preview-engineering', 'Engineering', ARRAY['Mechanical Engineering']),
  ('Scholar · Information Science', 'preview-information', 'Information', ARRAY['Information Science']),
  ('Scholar · Business & Economics', 'preview-business', 'Business', ARRAY['Finance']),
  ('Scholar · Life & Physical Sciences', 'preview-life-sciences', 'Sciences', ARRAY['Biological Sciences']),
  ('Scholar · Public Health', 'preview-health', 'Health', ARRAY['Public Health Science']),
  ('Scholar · Social Sciences & Policy', 'preview-social-sciences', 'Policy', ARRAY['Government and Politics']),
  ('Scholar · Media & Humanities', 'preview-media', 'Media', ARRAY['Journalism']),
  ('Scholar · Architecture', 'preview-architecture', 'Architecture', ARRAY['Architecture']),
  ('Scholar · Undecided', 'preview-undecided', 'Undecided', ARRAY['Letters and Sciences'])
) AS v(label, roster_uid, last_name, majors)
WHERE NOT EXISTS (
  SELECT 1 FROM "public"."dev_test_profiles" p WHERE p."label" = v.label
);
