/**
 * @file contracts/program-data.ts
 * @module shared/contracts
 *
 * Contract for the semester program-health export: every log and form the
 * program tracks for one semester, as a zip of CSV files. Developer-only
 * because it holds every scholar's self-reported data.
 */
import { download, endpoint, rowId, Schema } from "../contract.js";

export const semesterSummary = Schema.Struct({
  id: Schema.Number,
  name: Schema.String,
  startDate: Schema.String,
  endDate: Schema.String,
  isActive: Schema.Boolean,
});
export type SemesterSummary = typeof semesterSummary.Type;

/** Every semester, newest first. */
export const listSemesters = endpoint({
  method: "GET",
  path: "/api/program-data/semesters",
  access: "developer",
  output: Schema.Array(semesterSummary),
});

/** One semester's program-health data as a zip of CSVs. */
export const exportSemester = download({
  method: "GET",
  path: "/api/program-data/semesters/:semesterId/export",
  access: "developer",
  headers: { "Cache-Control": "no-store, max-age=0" },
  params: Schema.Struct({ semesterId: rowId }),
});
