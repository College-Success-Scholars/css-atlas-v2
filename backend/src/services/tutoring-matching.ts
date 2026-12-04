/**
 * @file tutoring-matching.ts
 * @module backend/services
 *
 * Pure matching for tutoring: which tutors and sessions fit a scholar's
 * courses and weekly availability, and which courses nobody covers. No I/O.
 *
 * A needed course is covered by a tutor "exactly" when the tutor lists that
 * code, or "by department" when the tutor lists any course with the same
 * leading letters (MATH141 for a MATH140 need). Exact ranks above department.
 */
import { courseDepartment, type CourseCoverage, type ScholarMatch, type TimeBlock } from "@css-atlas/shared/contracts/tutoring";
import { formatTimeRange, toMinutes, weekdayName } from "./tutoring-time.js";

/** A tutor's windows must overlap a scholar's by at least this long to suggest a new session. */
export const MIN_OVERLAP_MINUTES = 60;

export interface MatchTutor {
  id: string;
  name: string;
  courses: readonly string[];
  availability: readonly TimeBlock[];
}

/** A non-archived weekly session of an active tutor. */
export interface MatchSession {
  id: string;
  tutorId: string;
  weekday: number;
  start_time: string;
  end_time: string;
  location: string;
}

export interface MatchScholar {
  uid: string;
  name: string;
  /** Courses needed this semester; scholars with none are skipped. */
  courses: readonly string[];
  availability: readonly TimeBlock[];
  /** Sessions the scholar is already on. */
  sessionIds: ReadonlySet<string>;
}

export interface Cover {
  match: "exact" | "department";
  /** The needed courses this tutor covers, exact ones first. */
  courses: string[];
}

/** How a tutor's courses cover a scholar's needs, or null when they do not. */
export function coverNeeds(needed: readonly string[], tutorCourses: readonly string[]): Cover | null {
  const exact = needed.filter((course) => tutorCourses.includes(course));
  const tutorDepartments = new Set(tutorCourses.map(courseDepartment));
  const byDepartment = needed.filter(
    (course) => !exact.includes(course) && tutorDepartments.has(courseDepartment(course)),
  );
  if (exact.length > 0) return { match: "exact", courses: [...exact, ...byDepartment] };
  if (byDepartment.length > 0) return { match: "department", courses: byDepartment };
  return null;
}

/** "MATH140 exact" or "MATH140 via MATH dept". */
function coverLabel(cover: Cover): string {
  const course = cover.courses[0] ?? "";
  return cover.match === "exact" ? `${course} exact` : `${course} via ${courseDepartment(course)} dept`;
}

const slot = (block: TimeBlock) => `${weekdayName(block.weekday)} ${formatTimeRange(block.start_time, block.end_time)}`;

const minutesOf = (block: TimeBlock) => toMinutes(block.end_time) - toMinutes(block.start_time);

const fromMinutes = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Where two sets of weekly blocks are both free for at least `minimum` minutes, per weekday. */
export function overlapWindows(
  a: readonly TimeBlock[],
  b: readonly TimeBlock[],
  minimum = MIN_OVERLAP_MINUTES,
): TimeBlock[] {
  const windows: TimeBlock[] = [];
  for (const left of a) {
    for (const right of b) {
      if (left.weekday !== right.weekday) continue;
      const start = Math.max(toMinutes(left.start_time), toMinutes(right.start_time));
      const end = Math.min(toMinutes(left.end_time), toMinutes(right.end_time));
      if (end - start >= minimum) {
        windows.push({ weekday: left.weekday, start_time: fromMinutes(start), end_time: fromMinutes(end) });
      }
    }
  }
  return windows.sort(
    (x, y) => x.weekday - y.weekday || x.start_time.localeCompare(y.start_time) || x.end_time.localeCompare(y.end_time),
  );
}

function fitsInside(session: MatchSession, blocks: readonly TimeBlock[]): boolean {
  return blocks.some(
    (block) =>
      block.weekday === session.weekday &&
      toMinutes(block.start_time) <= toMinutes(session.start_time) &&
      toMinutes(session.end_time) <= toMinutes(block.end_time),
  );
}

const rank = (match: "exact" | "department") => (match === "exact" ? 0 : 1);

function matchScholar(
  scholar: MatchScholar,
  tutors: readonly MatchTutor[],
  sessions: readonly MatchSession[],
): ScholarMatch {
  const tutorById = new Map(tutors.map((tutor) => [tutor.id, tutor]));

  const sessionSuggestions = sessions
    .flatMap((session) => {
      const tutor = tutorById.get(session.tutorId);
      const cover = tutor ? coverNeeds(scholar.courses, tutor.courses) : null;
      if (!tutor || !cover || !fitsInside(session, scholar.availability)) return [];
      return [
        {
          session_id: session.id,
          tutor_name: tutor.name,
          weekday: session.weekday,
          start_time: session.start_time,
          end_time: session.end_time,
          location: session.location,
          courses: cover.courses,
          match: cover.match,
          already_on: scholar.sessionIds.has(session.id),
          reason: `${coverLabel(cover)} · ${slot({ ...session })}`,
        },
      ];
    })
    .sort(
      (x, y) =>
        rank(x.match) - rank(y.match) ||
        x.weekday - y.weekday ||
        x.start_time.localeCompare(y.start_time) ||
        x.session_id.localeCompare(y.session_id),
    );

  const tutorSuggestions = tutors
    .flatMap((tutor) => {
      const cover = coverNeeds(scholar.courses, tutor.courses);
      const windows = cover ? overlapWindows(tutor.availability, scholar.availability) : [];
      const best = [...windows].sort((x, y) => minutesOf(y) - minutesOf(x))[0];
      if (!cover || !best) return [];
      return [
        {
          tutor_id: tutor.id,
          tutor_name: tutor.name,
          courses: cover.courses,
          match: cover.match,
          windows,
          overlap_minutes: windows.reduce((total, window) => total + minutesOf(window), 0),
          reason: `${coverLabel(cover)} · ${slot(best)}`,
        },
      ];
    })
    .sort(
      (x, y) =>
        rank(x.match) - rank(y.match) || y.overlap_minutes - x.overlap_minutes || x.tutor_name.localeCompare(y.tutor_name),
    );

  return {
    scholar_uid: scholar.uid,
    name: scholar.name,
    courses: scholar.courses,
    sessions: sessionSuggestions,
    tutors: tutorSuggestions,
  };
}

/** Suggestions for every scholar who listed a course, in name order. */
export function buildMatches(input: {
  scholars: readonly MatchScholar[];
  tutors: readonly MatchTutor[];
  sessions: readonly MatchSession[];
}): ScholarMatch[] {
  return input.scholars
    .filter((scholar) => scholar.courses.length > 0)
    .map((scholar) => matchScholar(scholar, input.tutors, input.sessions))
    .sort((x, y) => x.name.localeCompare(y.name) || x.scholar_uid.localeCompare(y.scholar_uid));
}

/** For each needed course: how many scholars need it and how many tutors cover it. Uncovered first. */
export function buildCoverage(
  scholars: readonly Pick<MatchScholar, "courses">[],
  tutors: readonly Pick<MatchTutor, "courses">[],
): CourseCoverage[] {
  const needing = new Map<string, number>();
  for (const scholar of scholars) {
    for (const course of new Set(scholar.courses)) needing.set(course, (needing.get(course) ?? 0) + 1);
  }
  return [...needing.entries()]
    .map(([course, scholarsNeeding]) => {
      const exact = tutors.filter((tutor) => tutor.courses.includes(course)).length;
      const sameDepartment = tutors.filter((tutor) => tutor.courses.some((c) => courseDepartment(c) === courseDepartment(course))).length;
      return {
        course,
        scholars_needing: scholarsNeeding,
        tutors_exact: exact,
        tutors_department: sameDepartment - exact,
      };
    })
    .sort((x, y) => {
      const uncovered = (row: CourseCoverage) => (row.tutors_exact + row.tutors_department === 0 ? 0 : 1);
      return uncovered(x) - uncovered(y) || y.scholars_needing - x.scholars_needing || x.course.localeCompare(y.course);
    });
}
