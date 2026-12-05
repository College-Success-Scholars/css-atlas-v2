-- Career opportunities: a board anyone in the program can add to (internships,
-- fellowships, scholarships, research, jobs, programs, conferences,
-- competitions). Expands the unused `career_opportunities` stub (id, link).
--
-- Moderation: a post by a scholar starts as 'pending' and is visible only to
-- its author and to team leaders until a team leader approves it. A post by a
-- team leader goes live ('approved') at once. Authors edit and remove their own
-- posts; a scholar's edit sends the post back to 'pending'. Team leaders also
-- approve or reject pending posts and remove any post. Removing (and
-- rejecting) is a soft delete: deleted_at is set and the row stays.
--
-- majors empty = open to all majors. class_years empty = any year.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review, then regenerate types:
--   npm run db:types --prefix backend

ALTER TABLE "public"."career_opportunities"
  ADD COLUMN IF NOT EXISTS "title" "text",
  ADD COLUMN IF NOT EXISTS "organization" "text",
  ADD COLUMN IF NOT EXISTS "type" "text" DEFAULT 'other'::"text" NOT NULL,
  ADD COLUMN IF NOT EXISTS "description" "text",
  ADD COLUMN IF NOT EXISTS "deadline" "date",
  ADD COLUMN IF NOT EXISTS "deadline_rolling" boolean DEFAULT false NOT NULL,
  ADD COLUMN IF NOT EXISTS "pay_min" numeric,
  ADD COLUMN IF NOT EXISTS "pay_max" numeric,
  ADD COLUMN IF NOT EXISTS "pay_unit" "text",
  ADD COLUMN IF NOT EXISTS "location" "text",
  ADD COLUMN IF NOT EXISTS "work_mode" "text",
  ADD COLUMN IF NOT EXISTS "majors" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  ADD COLUMN IF NOT EXISTS "class_years" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  ADD COLUMN IF NOT EXISTS "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  ADD COLUMN IF NOT EXISTS "status" "text" DEFAULT 'pending'::"text" NOT NULL,
  ADD COLUMN IF NOT EXISTS "created_by" "uuid" DEFAULT "auth"."uid"(),
  ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  ADD COLUMN IF NOT EXISTS "reviewed_by" "uuid",
  ADD COLUMN IF NOT EXISTS "reviewed_at" timestamp with time zone,
  ADD COLUMN IF NOT EXISTS "deleted_by" "uuid",
  ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;

-- Any rows left in the stub become pending posts for a team leader to review;
-- ones without a usable link are removed (soft).
UPDATE "public"."career_opportunities"
SET "title" = COALESCE("title", 'Untitled opportunity'),
    "organization" = COALESCE("organization", 'Unknown organization')
WHERE "title" IS NULL OR "organization" IS NULL;

UPDATE "public"."career_opportunities"
SET "deleted_at" = "now"()
WHERE "deleted_at" IS NULL
  AND ("link" IS NULL OR "link" !~ '^https?://');

ALTER TABLE "public"."career_opportunities"
  ALTER COLUMN "title" SET NOT NULL,
  ALTER COLUMN "organization" SET NOT NULL;

ALTER TABLE "public"."career_opportunities"
  ADD CONSTRAINT "career_opportunities_title_check" CHECK (length(btrim("title")) BETWEEN 1 AND 200),
  ADD CONSTRAINT "career_opportunities_organization_check" CHECK (length(btrim("organization")) BETWEEN 1 AND 200),
  ADD CONSTRAINT "career_opportunities_type_check" CHECK ("type" IN (
    'internship', 'fellowship', 'scholarship', 'research', 'full_time',
    'program', 'conference', 'competition', 'other'
  )),
  ADD CONSTRAINT "career_opportunities_link_check"
    CHECK ("deleted_at" IS NOT NULL OR ("link" ~ '^https?://' AND length("link") <= 2000)),
  ADD CONSTRAINT "career_opportunities_description_check"
    CHECK ("description" IS NULL OR length("description") <= 4000),
  ADD CONSTRAINT "career_opportunities_pay_check" CHECK (
    ("pay_min" IS NULL OR "pay_min" >= 0)
    AND ("pay_max" IS NULL OR "pay_max" >= 0)
    AND ("pay_min" IS NULL OR "pay_max" IS NULL OR "pay_min" <= "pay_max")
  ),
  ADD CONSTRAINT "career_opportunities_pay_unit_check"
    CHECK ("pay_unit" IS NULL OR "pay_unit" IN ('hourly', 'salary', 'stipend', 'unpaid')),
  ADD CONSTRAINT "career_opportunities_location_check"
    CHECK ("location" IS NULL OR length("location") <= 200),
  ADD CONSTRAINT "career_opportunities_work_mode_check"
    CHECK ("work_mode" IS NULL OR "work_mode" IN ('remote', 'hybrid', 'in_person')),
  ADD CONSTRAINT "career_opportunities_status_check" CHECK ("status" IN ('pending', 'approved')),
  ADD CONSTRAINT "career_opportunities_created_by_fkey"
    FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL,
  ADD CONSTRAINT "career_opportunities_reviewed_by_fkey"
    FOREIGN KEY ("reviewed_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL,
  ADD CONSTRAINT "career_opportunities_deleted_by_fkey"
    FOREIGN KEY ("deleted_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;

COMMENT ON TABLE "public"."career_opportunities" IS
  'Crowdsourced career opportunities. Scholar posts start pending until a team leader approves; team leader posts start approved. deleted_at = soft delete (removed or rejected). majors/class_years empty = open to all.';

CREATE INDEX IF NOT EXISTS "career_opportunities_active_idx"
  ON "public"."career_opportunities" ("status", "deadline")
  WHERE "deleted_at" IS NULL;

-- Maintain updated_at on save.
CREATE OR REPLACE FUNCTION "public"."set_career_opportunity_updated_at"() RETURNS "trigger"
  LANGUAGE "plpgsql"
  AS $$
BEGIN
  NEW."updated_at" = "now"();
  RETURN NEW;
END;
$$;

ALTER FUNCTION "public"."set_career_opportunity_updated_at"() OWNER TO "postgres";

DROP TRIGGER IF EXISTS "set_career_opportunity_updated_at" ON "public"."career_opportunities";

CREATE TRIGGER "set_career_opportunity_updated_at"
  BEFORE UPDATE ON "public"."career_opportunities"
  FOR EACH ROW
  EXECUTE FUNCTION "public"."set_career_opportunity_updated_at"();

-- Majors for the post form's picker. user_roster itself is not readable by
-- scholars, so this returns only the distinct major names.
CREATE OR REPLACE FUNCTION "public"."list_roster_majors"() RETURNS SETOF "text"
  LANGUAGE "sql"
  STABLE
  SECURITY DEFINER
  SET "search_path" = "public"
  AS $$
  SELECT DISTINCT btrim(m)
  FROM public.user_roster, unnest(user_roster.majors) AS m
  WHERE btrim(m) <> ''
  ORDER BY 1;
$$;

ALTER FUNCTION "public"."list_roster_majors"() OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."list_roster_majors"() FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."list_roster_majors"() TO "authenticated", "service_role";

-- Row level security. The stub had RLS on with no policies.
ALTER TABLE "public"."career_opportunities" ENABLE ROW LEVEL SECURITY;

-- Everyone signed in sees approved posts. Authors also see their own (pending
-- or removed), and team leaders see every row so they can review and so a
-- soft delete can return the row it changed.
DROP POLICY IF EXISTS "career_opportunities_select" ON "public"."career_opportunities";

CREATE POLICY "career_opportunities_select"
  ON "public"."career_opportunities"
  FOR SELECT
  TO "authenticated"
  USING (
    ("status" = 'approved' AND "deleted_at" IS NULL)
    OR "created_by" = (SELECT auth.uid())
    OR public.is_team_leader_or_above()
  );

-- Anyone signed in may post as themselves. Only team leaders may post straight
-- to 'approved'.
DROP POLICY IF EXISTS "career_opportunities_insert" ON "public"."career_opportunities";

CREATE POLICY "career_opportunities_insert"
  ON "public"."career_opportunities"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (
    "created_by" = (SELECT auth.uid())
    AND "deleted_at" IS NULL
    AND ("status" = 'pending' OR public.is_team_leader_or_above())
  );

-- Authors update their own live rows; team leaders any live row. A scholar's
-- save must leave the row pending unless it is removing it.
DROP POLICY IF EXISTS "career_opportunities_update" ON "public"."career_opportunities";

CREATE POLICY "career_opportunities_update"
  ON "public"."career_opportunities"
  FOR UPDATE
  TO "authenticated"
  USING (
    "deleted_at" IS NULL
    AND ("created_by" = (SELECT auth.uid()) OR public.is_team_leader_or_above())
  )
  WITH CHECK (
    public.is_team_leader_or_above()
    OR (
      "created_by" = (SELECT auth.uid())
      AND ("status" = 'pending' OR "deleted_at" IS NOT NULL)
    )
  );

-- No hard deletes from the app; no anonymous access.
REVOKE ALL ON "public"."career_opportunities" FROM "anon";
REVOKE DELETE, TRUNCATE, REFERENCES, TRIGGER ON "public"."career_opportunities" FROM "authenticated";
GRANT SELECT, INSERT, UPDATE ON "public"."career_opportunities" TO "authenticated";
GRANT ALL ON "public"."career_opportunities" TO "service_role";
GRANT ALL ON "public"."career_opportunities" TO "postgres";
