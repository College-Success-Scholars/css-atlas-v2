-- Research-backed form fields (weekly memo UX work, Dec 2026).
-- All columns are nullable: rows written before the Google Forms and their
-- Apps Script are updated simply leave them empty.

-- WAHF: a weekly count replaces the Yes/No missed_classes (kept for history).
-- "3 or more" on the form is stored as 3.
alter table public.whaf_form_logs
  add column if not exists missed_class_count smallint
    check (missed_class_count between 0 and 3),
  add column if not exists hardest_class_confidence smallint
    check (hardest_class_confidence between 1 and 5);

comment on column public.whaf_form_logs.missed_class_count is
  'Class meetings missed this week: 0, 1, 2, or 3 (= 3 or more). Replaces the Yes/No missed_classes.';
comment on column public.whaf_form_logs.hardest_class_confidence is
  'Confidence (1-5) of reaching the target grade in the hardest class this term.';

-- MCF: a goal loop between check-ins.
alter table public.mcf_form_logs
  add column if not exists next_week_goal text,
  add column if not exists last_goal_met text
    check (last_goal_met in ('yes', 'partly', 'no'));

comment on column public.mcf_form_logs.next_week_goal is
  'Goal the mentee set for the coming week.';
comment on column public.mcf_form_logs.last_goal_met is
  'Whether the mentee met the goal set at the previous check-in: yes, partly or no.';
