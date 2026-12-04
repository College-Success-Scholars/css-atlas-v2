-- Tutoring: match paid tutors to scholars by course and time, run recurring
-- group sessions, and track cancellations.
--
-- tutors                       the people Emmanuel hires, with the course codes each covers.
-- tutoring_needs               the courses a scholar wants help with this semester.
-- tutoring_availability        weekly free blocks, owned by exactly one tutor or scholar.
-- tutoring_sessions            a tutor's recurring weekly slot, or a one-off date.
-- tutoring_session_scholars    scholars Emmanuel matched to a session (drop-ins still welcome).
-- tutoring_cancellations       a whole date cancelled (by the tutor or a manager).
-- tutoring_absences            one expected scholar says "not coming" for one date.
--
-- Occurrences are not stored: a weekly session occurs on every date of its
-- semester with the same ISO weekday. Only exceptions (cancellations, absences) are rows.
--
-- Access is decided by the backend (tutoring.service.ts), which reads and
-- writes with the service role. RLS is on with no client policies, so the
-- browser and the anon/authenticated keys cannot reach these tables.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review, then regenerate types:
--   npm run db:types --prefix backend

CREATE TABLE IF NOT EXISTS "public"."tutors" (
  "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
  "first_name" "text" NOT NULL,
  "last_name" "text" NOT NULL,
  "email" "text" NOT NULL,
  "courses" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  CONSTRAINT "tutors_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tutors_email_key" UNIQUE ("email"),
  CONSTRAINT "tutors_email_lowercase_check" CHECK ("email" = lower(btrim("email"))),
  CONSTRAINT "tutors_name_check" CHECK (length(btrim("first_name")) > 0 AND length(btrim("last_name")) > 0)
);

ALTER TABLE "public"."tutors" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutors" IS
  'Paid tutors (UMD undergrads, grads, OMSE employees). email is the lowercase UMD address; it links to the login profile through profiles.emails. courses are normalized codes such as MATH140.';

CREATE TABLE IF NOT EXISTS "public"."tutoring_needs" (
  "scholar_uid" "text" NOT NULL,
  "semester_id" integer NOT NULL,
  "courses" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
  "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  CONSTRAINT "tutoring_needs_pkey" PRIMARY KEY ("scholar_uid", "semester_id"),
  CONSTRAINT "tutoring_needs_scholar_uid_fkey"
    FOREIGN KEY ("scholar_uid") REFERENCES "public"."user_roster"("uid") ON DELETE CASCADE,
  CONSTRAINT "tutoring_needs_semester_id_fkey"
    FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE CASCADE
);

ALTER TABLE "public"."tutoring_needs" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_needs" IS
  'Courses a scholar wants tutoring in for one semester (normalized codes). One row per scholar and semester.';

CREATE TABLE IF NOT EXISTS "public"."tutoring_availability" (
  "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
  "semester_id" integer NOT NULL,
  "tutor_id" "uuid",
  "scholar_uid" "text",
  "weekday" smallint NOT NULL,
  "start_time" time without time zone NOT NULL,
  "end_time" time without time zone NOT NULL,
  CONSTRAINT "tutoring_availability_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tutoring_availability_semester_id_fkey"
    FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_availability_tutor_id_fkey"
    FOREIGN KEY ("tutor_id") REFERENCES "public"."tutors"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_availability_scholar_uid_fkey"
    FOREIGN KEY ("scholar_uid") REFERENCES "public"."user_roster"("uid") ON DELETE CASCADE,
  CONSTRAINT "tutoring_availability_one_owner_check" CHECK (num_nonnulls("tutor_id", "scholar_uid") = 1),
  CONSTRAINT "tutoring_availability_weekday_check" CHECK ("weekday" BETWEEN 1 AND 7),
  CONSTRAINT "tutoring_availability_order_check" CHECK ("end_time" > "start_time"),
  CONSTRAINT "tutoring_availability_steps_check" CHECK (
    EXTRACT(MINUTE FROM "start_time")::integer IN (0, 30)
    AND EXTRACT(MINUTE FROM "end_time")::integer IN (0, 30)
    AND EXTRACT(SECOND FROM "start_time") = 0
    AND EXTRACT(SECOND FROM "end_time") = 0
  )
);

ALTER TABLE "public"."tutoring_availability" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_availability" IS
  'Weekly free blocks for one semester. weekday is ISO (Mon=1 .. Sun=7). Exactly one of tutor_id or scholar_uid is set. Times are program-local (America/New_York) on 30-minute steps.';

CREATE INDEX IF NOT EXISTS "tutoring_availability_tutor_idx"
  ON "public"."tutoring_availability" ("semester_id", "tutor_id");
CREATE INDEX IF NOT EXISTS "tutoring_availability_scholar_idx"
  ON "public"."tutoring_availability" ("semester_id", "scholar_uid");

CREATE TABLE IF NOT EXISTS "public"."tutoring_sessions" (
  "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
  "semester_id" integer NOT NULL,
  "tutor_id" "uuid" NOT NULL,
  "weekday" smallint,
  "one_off_date" date,
  "start_time" time without time zone NOT NULL,
  "end_time" time without time zone NOT NULL,
  "location" "text" NOT NULL,
  "created_by" "uuid" DEFAULT "auth"."uid"(),
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  "archived_at" timestamp with time zone,
  CONSTRAINT "tutoring_sessions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tutoring_sessions_semester_id_fkey"
    FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_sessions_tutor_id_fkey"
    FOREIGN KEY ("tutor_id") REFERENCES "public"."tutors"("id"),
  CONSTRAINT "tutoring_sessions_created_by_fkey"
    FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL,
  CONSTRAINT "tutoring_sessions_weekly_or_one_off_check" CHECK (num_nonnulls("weekday", "one_off_date") = 1),
  CONSTRAINT "tutoring_sessions_weekday_check" CHECK ("weekday" IS NULL OR "weekday" BETWEEN 1 AND 7),
  CONSTRAINT "tutoring_sessions_order_check" CHECK ("end_time" > "start_time"),
  CONSTRAINT "tutoring_sessions_steps_check" CHECK (
    EXTRACT(MINUTE FROM "start_time")::integer IN (0, 30)
    AND EXTRACT(MINUTE FROM "end_time")::integer IN (0, 30)
    AND EXTRACT(SECOND FROM "start_time") = 0
    AND EXTRACT(SECOND FROM "end_time") = 0
  ),
  CONSTRAINT "tutoring_sessions_location_check" CHECK (length(btrim("location")) BETWEEN 1 AND 200)
);

ALTER TABLE "public"."tutoring_sessions" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_sessions" IS
  'A tutor''s recurring weekly slot (weekday set) or a one-off date (one_off_date set, used for reschedules). Archiving hides a session instead of deleting it. Any scholar may attend any session for any of the tutor''s courses.';

CREATE INDEX IF NOT EXISTS "tutoring_sessions_active_idx"
  ON "public"."tutoring_sessions" ("semester_id", "tutor_id")
  WHERE "archived_at" IS NULL;

CREATE TABLE IF NOT EXISTS "public"."tutoring_session_scholars" (
  "session_id" "uuid" NOT NULL,
  "scholar_uid" "text" NOT NULL,
  CONSTRAINT "tutoring_session_scholars_pkey" PRIMARY KEY ("session_id", "scholar_uid"),
  CONSTRAINT "tutoring_session_scholars_session_id_fkey"
    FOREIGN KEY ("session_id") REFERENCES "public"."tutoring_sessions"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_session_scholars_scholar_uid_fkey"
    FOREIGN KEY ("scholar_uid") REFERENCES "public"."user_roster"("uid") ON DELETE CASCADE
);

ALTER TABLE "public"."tutoring_session_scholars" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_session_scholars" IS
  'Scholars a manager matched to a session. They are the expected attendees; drop-ins are still welcome.';

CREATE TABLE IF NOT EXISTS "public"."tutoring_cancellations" (
  "session_id" "uuid" NOT NULL,
  "date" date NOT NULL,
  "cancelled_by" "uuid" DEFAULT "auth"."uid"(),
  "reason" "text",
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  CONSTRAINT "tutoring_cancellations_pkey" PRIMARY KEY ("session_id", "date"),
  CONSTRAINT "tutoring_cancellations_session_id_fkey"
    FOREIGN KEY ("session_id") REFERENCES "public"."tutoring_sessions"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_cancellations_cancelled_by_fkey"
    FOREIGN KEY ("cancelled_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL,
  CONSTRAINT "tutoring_cancellations_reason_check" CHECK ("reason" IS NULL OR length("reason") <= 500)
);

ALTER TABLE "public"."tutoring_cancellations" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_cancellations" IS
  'One whole occurrence (session + date) cancelled by the session''s tutor or a manager. Deleting the row un-cancels it.';

CREATE TABLE IF NOT EXISTS "public"."tutoring_absences" (
  "session_id" "uuid" NOT NULL,
  "date" date NOT NULL,
  "scholar_uid" "text" NOT NULL,
  "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
  CONSTRAINT "tutoring_absences_pkey" PRIMARY KEY ("session_id", "date", "scholar_uid"),
  CONSTRAINT "tutoring_absences_session_id_fkey"
    FOREIGN KEY ("session_id") REFERENCES "public"."tutoring_sessions"("id") ON DELETE CASCADE,
  CONSTRAINT "tutoring_absences_scholar_uid_fkey"
    FOREIGN KEY ("scholar_uid") REFERENCES "public"."user_roster"("uid") ON DELETE CASCADE
);

ALTER TABLE "public"."tutoring_absences" OWNER TO "postgres";

COMMENT ON TABLE "public"."tutoring_absences" IS
  'An expected scholar saying "not coming" for one date of a session. Deleting the row means they are coming after all.';

-- Maintain updated_at on save.
CREATE OR REPLACE FUNCTION "public"."set_tutoring_updated_at"() RETURNS "trigger"
  LANGUAGE "plpgsql"
  AS $$
BEGIN
  NEW."updated_at" = "now"();
  RETURN NEW;
END;
$$;

ALTER FUNCTION "public"."set_tutoring_updated_at"() OWNER TO "postgres";

DROP TRIGGER IF EXISTS "set_tutors_updated_at" ON "public"."tutors";

CREATE TRIGGER "set_tutors_updated_at"
  BEFORE UPDATE ON "public"."tutors"
  FOR EACH ROW
  EXECUTE FUNCTION "public"."set_tutoring_updated_at"();

DROP TRIGGER IF EXISTS "set_tutoring_needs_updated_at" ON "public"."tutoring_needs";

CREATE TRIGGER "set_tutoring_needs_updated_at"
  BEFORE UPDATE ON "public"."tutoring_needs"
  FOR EACH ROW
  EXECUTE FUNCTION "public"."set_tutoring_updated_at"();

-- RLS on, no client policies: only the backend (service role) touches these tables.
ALTER TABLE "public"."tutors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_needs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_availability" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_session_scholars" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_cancellations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tutoring_absences" ENABLE ROW LEVEL SECURITY;

GRANT ALL ON "public"."tutors" TO "service_role";
GRANT ALL ON "public"."tutoring_needs" TO "service_role";
GRANT ALL ON "public"."tutoring_availability" TO "service_role";
GRANT ALL ON "public"."tutoring_sessions" TO "service_role";
GRANT ALL ON "public"."tutoring_session_scholars" TO "service_role";
GRANT ALL ON "public"."tutoring_cancellations" TO "service_role";
GRANT ALL ON "public"."tutoring_absences" TO "service_role";
GRANT ALL ON "public"."tutors" TO "postgres";
GRANT ALL ON "public"."tutoring_needs" TO "postgres";
GRANT ALL ON "public"."tutoring_availability" TO "postgres";
GRANT ALL ON "public"."tutoring_sessions" TO "postgres";
GRANT ALL ON "public"."tutoring_session_scholars" TO "postgres";
GRANT ALL ON "public"."tutoring_cancellations" TO "postgres";
GRANT ALL ON "public"."tutoring_absences" TO "postgres";
