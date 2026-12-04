-- Assignments: forms and tasks the Program Coordinator (or a developer) sends
-- to team leaders, so they no longer get lost in Slack history.
--
-- assignments             one row per thing to do (title, form link, message,
--                         optional due date). audience_teams empty = every team
--                         leader; otherwise only profiles whose `teams` overlap.
-- assignment_completions  one row per (assignment, profile) a team leader has
--                         checked off. Private to that profile: it is a personal
--                         to-do mark, not proof the form was submitted.
--
-- Membership is checked on read, so someone added to a team later sees that
-- team's open assignments. Archiving hides an assignment instead of deleting it.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review, then regenerate types:
--   npm run db:types --prefix backend

CREATE TABLE IF NOT EXISTS "public"."assignments" (
  "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
  "title" "text" NOT NULL,
  "form_url" "text" NOT NULL,
  "message" "text",
  "due_date" "date",
  "audience_teams" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  "source" "text" DEFAULT 'atlas'::"text" NOT NULL,
  "created_by" "uuid" DEFAULT "auth"."uid"(),
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  "archived_at" timestamp with time zone,
  CONSTRAINT "assignments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "assignments_title_check" CHECK (length(btrim("title")) BETWEEN 1 AND 200),
  CONSTRAINT "assignments_form_url_check" CHECK ("form_url" ~ '^https://' AND length("form_url") <= 2000),
  CONSTRAINT "assignments_message_check" CHECK ("message" IS NULL OR length("message") <= 2000),
  CONSTRAINT "assignments_source_check" CHECK ("source" IN ('atlas', 'slack')),
  CONSTRAINT "assignments_created_by_fkey"
    FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL
);

ALTER TABLE "public"."assignments" OWNER TO "postgres";

COMMENT ON TABLE "public"."assignments" IS
  'Forms/tasks sent to team leaders. audience_teams empty = all team leaders; otherwise profiles whose teams overlap. source records where it was created (atlas form, later the Slack bot).';

CREATE INDEX IF NOT EXISTS "assignments_active_idx"
  ON "public"."assignments" ("due_date")
  WHERE "archived_at" IS NULL;

CREATE TABLE IF NOT EXISTS "public"."assignment_completions" (
  "assignment_id" "uuid" NOT NULL,
  "profile_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
  "completed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  CONSTRAINT "assignment_completions_pkey" PRIMARY KEY ("assignment_id", "profile_id"),
  CONSTRAINT "assignment_completions_assignment_id_fkey"
    FOREIGN KEY ("assignment_id") REFERENCES "public"."assignments"("id") ON DELETE CASCADE,
  CONSTRAINT "assignment_completions_profile_id_fkey"
    FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE
);

ALTER TABLE "public"."assignment_completions" OWNER TO "postgres";

COMMENT ON TABLE "public"."assignment_completions" IS
  'A team leader''s private "done" mark on an assignment. Not proof of submission; only the owner can read or change it.';

-- Maintain updated_at on save.
CREATE OR REPLACE FUNCTION "public"."set_assignment_updated_at"() RETURNS "trigger"
  LANGUAGE "plpgsql"
  AS $$
BEGIN
  NEW."updated_at" = "now"();
  RETURN NEW;
END;
$$;

ALTER FUNCTION "public"."set_assignment_updated_at"() OWNER TO "postgres";

DROP TRIGGER IF EXISTS "set_assignment_updated_at" ON "public"."assignments";

CREATE TRIGGER "set_assignment_updated_at"
  BEFORE UPDATE ON "public"."assignments"
  FOR EACH ROW
  EXECUTE FUNCTION "public"."set_assignment_updated_at"();

ALTER TABLE "public"."assignments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."assignment_completions" ENABLE ROW LEVEL SECURITY;

-- Developers (the Program Coordinator holds this role) see and manage every
-- assignment. Team leaders see active ones aimed at everyone or at a team they
-- are on. The backend applies the same audience rule for a developer's test
-- persona, whose teams are not in profiles.
DROP POLICY IF EXISTS "assignments_select" ON "public"."assignments";

CREATE POLICY "assignments_select"
  ON "public"."assignments"
  FOR SELECT
  TO "authenticated"
  USING (
    public.is_developer()
    OR (
      public.is_team_leader_or_above()
      AND "archived_at" IS NULL
      AND (
        "audience_teams" = '{}'::"text"[]
        OR "audience_teams" && COALESCE(
          (SELECT p."teams" FROM public.profiles p WHERE p."id" = (SELECT auth.uid())),
          '{}'::"text"[]
        )
      )
    )
  );

DROP POLICY IF EXISTS "assignments_insert_developer" ON "public"."assignments";

CREATE POLICY "assignments_insert_developer"
  ON "public"."assignments"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (public.is_developer());

DROP POLICY IF EXISTS "assignments_update_developer" ON "public"."assignments";

CREATE POLICY "assignments_update_developer"
  ON "public"."assignments"
  FOR UPDATE
  TO "authenticated"
  USING (public.is_developer())
  WITH CHECK (public.is_developer());

-- Completions: owner only, bound to auth.uid().
DROP POLICY IF EXISTS "assignment_completions_select_owner" ON "public"."assignment_completions";

CREATE POLICY "assignment_completions_select_owner"
  ON "public"."assignment_completions"
  FOR SELECT
  TO "authenticated"
  USING ("profile_id" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "assignment_completions_insert_owner" ON "public"."assignment_completions";

CREATE POLICY "assignment_completions_insert_owner"
  ON "public"."assignment_completions"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (
    "profile_id" = (SELECT auth.uid())
    AND public.is_team_leader_or_above()
  );

DROP POLICY IF EXISTS "assignment_completions_delete_owner" ON "public"."assignment_completions";

CREATE POLICY "assignment_completions_delete_owner"
  ON "public"."assignment_completions"
  FOR DELETE
  TO "authenticated"
  USING ("profile_id" = (SELECT auth.uid()));

GRANT SELECT, INSERT, UPDATE ON "public"."assignments" TO "authenticated";
GRANT SELECT, INSERT, DELETE ON "public"."assignment_completions" TO "authenticated";
GRANT ALL ON "public"."assignments" TO "service_role";
GRANT ALL ON "public"."assignment_completions" TO "service_role";
GRANT ALL ON "public"."assignments" TO "postgres";
GRANT ALL ON "public"."assignment_completions" TO "postgres";
