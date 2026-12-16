-- Scholar schedule changes: a scholar's standing front desk (FD) and study
-- session (SS) shift slots become a log of changes, each covering a range of
-- campus weeks, instead of one editable set of rows.
--
-- schedule_changes       one row per request or direct edit: who, which weeks,
--                        which kinds it sets, why, and how it was decided.
-- schedule_change_slots  the slots a change sets, for the kinds it lists.
--
-- The schedule in effect on a date is computed by shared/schedule.ts: approved
-- changes apply in decided_at order, and each overwrites only its own kinds
-- for the dates it covers. Nothing is rewritten in place, so past weeks change
-- only when a change says so.
--
-- Access is decided by the backend (schedule-change.service.ts), which writes
-- with the service role. Team leaders and above can read.
--
-- This migration also moves the current sign-up sheet schedule into one
-- approved change per scholar and semester, then freezes
-- scholar_shift_assignments as scholar_shift_assignments_legacy.
--
-- Not applied by the change author. Apply with `supabase db push` (staging,
-- then prod) after review, then regenerate types:
--   npm run db:types -w @css-atlas/backend

CREATE TABLE public.schedule_changes (
  id            uuid        NOT NULL DEFAULT gen_random_uuid(),
  scholar_id    text        NOT NULL,
  semester_id   integer     NOT NULL,
  start_week    integer     NOT NULL,
  end_week      integer,
  start_date    date        NOT NULL,
  end_date      date,
  kinds         public.session_kind[] NOT NULL,
  reason        text        NOT NULL,
  status        text        NOT NULL,
  direct        boolean     NOT NULL DEFAULT false,
  base_version  timestamptz,
  requested_by  uuid,
  requested_at  timestamptz NOT NULL DEFAULT now(),
  decided_by    uuid,
  decided_at    timestamptz,
  decision_note text,
  CONSTRAINT schedule_changes_pkey PRIMARY KEY (id),
  CONSTRAINT schedule_changes_scholar_id_fkey
    FOREIGN KEY (scholar_id) REFERENCES public.user_roster(uid) ON DELETE CASCADE,
  CONSTRAINT schedule_changes_semester_id_fkey
    FOREIGN KEY (semester_id) REFERENCES public.semesters(id),
  CONSTRAINT schedule_changes_requested_by_fkey
    FOREIGN KEY (requested_by) REFERENCES public.profiles(id),
  CONSTRAINT schedule_changes_decided_by_fkey
    FOREIGN KEY (decided_by) REFERENCES public.profiles(id),
  CONSTRAINT schedule_changes_status_check
    CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  CONSTRAINT schedule_changes_weeks_check
    CHECK (end_week IS NULL OR end_week >= start_week),
  CONSTRAINT schedule_changes_kinds_check
    CHECK (cardinality(kinds) > 0),
  CONSTRAINT schedule_changes_approved_decided_check
    CHECK (status <> 'approved' OR decided_at IS NOT NULL)
);

ALTER TABLE public.schedule_changes OWNER TO postgres;

COMMENT ON TABLE public.schedule_changes IS
  'A request or direct edit of a scholar''s standing FD/SS slots for a range of campus weeks. Approved changes apply in decided_at order; each overwrites only its kinds for [start_date, end_date]. See shared/schedule.ts.';
COMMENT ON COLUMN public.schedule_changes.kinds IS
  'The kinds this change sets. A kind listed here with no slots means "no shifts of that kind".';
COMMENT ON COLUMN public.schedule_changes.end_week IS
  'Null means through the end of the semester.';
COMMENT ON COLUMN public.schedule_changes.base_version IS
  'Latest decided_at among the scholar''s approved changes in this semester when the request was made. A request is out of date once a later change is approved.';
COMMENT ON COLUMN public.schedule_changes.requested_by IS
  'Null only for the import from the sign-up sheet.';

CREATE UNIQUE INDEX schedule_changes_one_pending_per_scholar
  ON public.schedule_changes USING btree (scholar_id)
  WHERE status = 'pending';

CREATE INDEX schedule_changes_scholar_semester_status
  ON public.schedule_changes USING btree (scholar_id, semester_id, status);

CREATE TABLE public.schedule_change_slots (
  id          uuid    NOT NULL DEFAULT gen_random_uuid(),
  change_id   uuid    NOT NULL,
  session_kind public.session_kind NOT NULL,
  day_of_week smallint NOT NULL,
  start_time  time without time zone NOT NULL,
  end_time    time without time zone NOT NULL,
  CONSTRAINT schedule_change_slots_pkey PRIMARY KEY (id),
  CONSTRAINT schedule_change_slots_change_id_fkey
    FOREIGN KEY (change_id) REFERENCES public.schedule_changes(id) ON DELETE CASCADE,
  CONSTRAINT schedule_change_slots_day_of_week_check CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT schedule_change_slots_time_order_check CHECK (end_time > start_time)
);

ALTER TABLE public.schedule_change_slots OWNER TO postgres;

COMMENT ON COLUMN public.schedule_change_slots.day_of_week IS
  'sunday = 0, monday = 1, etc.';

CREATE INDEX schedule_change_slots_change_id
  ON public.schedule_change_slots USING btree (change_id);

ALTER TABLE public.schedule_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_change_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "schedule_changes_select_team_leader"
  ON public.schedule_changes
  FOR SELECT
  TO authenticated
  USING (public.is_team_leader_or_above());

CREATE POLICY "schedule_changes_service_role_all"
  ON public.schedule_changes
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "schedule_change_slots_select_team_leader"
  ON public.schedule_change_slots
  FOR SELECT
  TO authenticated
  USING (public.is_team_leader_or_above());

CREATE POLICY "schedule_change_slots_service_role_all"
  ON public.schedule_change_slots
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT ON TABLE public.schedule_changes TO authenticated;
GRANT SELECT ON TABLE public.schedule_change_slots TO authenticated;
GRANT ALL ON TABLE public.schedule_changes TO service_role;
GRANT ALL ON TABLE public.schedule_change_slots TO service_role;

-- Insert a change and its slots in one transaction, so a reader never sees an
-- approved change with no slots. Called by the backend with the service role.
CREATE FUNCTION public.insert_schedule_change(p_change jsonb, p_slots jsonb)
  RETURNS uuid
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
DECLARE
  c public.schedule_changes;
  new_id uuid;
BEGIN
  c := jsonb_populate_record(NULL::public.schedule_changes, p_change);
  INSERT INTO public.schedule_changes (
    scholar_id, semester_id, start_week, end_week, start_date, end_date, kinds,
    reason, status, direct, base_version, requested_by, requested_at,
    decided_by, decided_at, decision_note
  ) VALUES (
    c.scholar_id, c.semester_id, c.start_week, c.end_week, c.start_date, c.end_date, c.kinds,
    c.reason, c.status, COALESCE(c.direct, false), c.base_version, c.requested_by,
    COALESCE(c.requested_at, now()), c.decided_by, c.decided_at, c.decision_note
  )
  RETURNING id INTO new_id;

  INSERT INTO public.schedule_change_slots (change_id, session_kind, day_of_week, start_time, end_time)
  SELECT new_id, s.session_kind, s.day_of_week, s.start_time, s.end_time
  FROM jsonb_populate_recordset(NULL::public.schedule_change_slots, p_slots) AS s;

  RETURN new_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.insert_schedule_change(jsonb, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.insert_schedule_change(jsonb, jsonb) TO service_role;

-- Import: one approved change per scholar and semester that has active rows.
-- It starts at week 1, sets both kinds, and carries every active slot. Its
-- decided_at is the newest created_at among those rows, so any change
-- approved after the import wins over it.
WITH active AS (
  SELECT scholar_id, semester_id, max(created_at) AS decided_at
  FROM public.scholar_shift_assignments
  WHERE is_active
  GROUP BY scholar_id, semester_id
), imported AS (
  INSERT INTO public.schedule_changes (
    scholar_id, semester_id, start_week, start_date, kinds, reason, status,
    direct, requested_by, requested_at, decided_at
  )
  SELECT
    a.scholar_id, a.semester_id, 1, s.start_date,
    ARRAY['front_desk', 'study_session']::public.session_kind[],
    'Imported from the sign-up sheet', 'approved',
    true, NULL, a.decided_at, a.decided_at
  FROM active a
  JOIN public.semesters s ON s.id = a.semester_id
  RETURNING id, scholar_id, semester_id
)
INSERT INTO public.schedule_change_slots (change_id, session_kind, day_of_week, start_time, end_time)
SELECT i.id, o.session_kind, o.day_of_week, o.start_time, o.end_time
FROM imported i
JOIN public.scholar_shift_assignments o
  ON o.scholar_id = i.scholar_id AND o.semester_id = i.semester_id AND o.is_active;

-- Freeze the old table (same approach as 20260821010000_freeze_session_records).
ALTER TABLE IF EXISTS public.scholar_shift_assignments
  RENAME TO scholar_shift_assignments_legacy;

COMMENT ON TABLE public.scholar_shift_assignments_legacy IS
  'Frozen snapshot. Do not use. Standing shifts live in schedule_changes and schedule_change_slots.';

DROP POLICY IF EXISTS scholar_shift_assignments_write_admin ON public.scholar_shift_assignments_legacy;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.scholar_shift_assignments_legacy FROM anon, authenticated;

GRANT SELECT ON TABLE public.scholar_shift_assignments_legacy TO anon, authenticated, service_role;
