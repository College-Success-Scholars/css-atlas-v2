/**
 * @file api/query.ts
 * @module shared/api
 *
 * Query value schemas shared by every collection's filters.
 */
import { Schema, SchemaTransformation } from "effect";
import { parseEasternDate } from "../eastern-time.js";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const RFC_3339 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/i;

/** Midnight at the start of a date in the program's time zone, or the timestamp itself. */
const toInstant = (text: string): Date => (DATE_ONLY.test(text) ? parseEasternDate(text) : new Date(text));

/**
 * A `since`/`until` bound: an RFC 3339 timestamp, or a YYYY-MM-DD date, which
 * means midnight at the start of that day in the program's time zone.
 */
export const instant = Schema.String.check(
  Schema.makeFilter((text) =>
    (DATE_ONLY.test(text) || RFC_3339.test(text)) && !Number.isNaN(toInstant(text).getTime())
      ? undefined
      : "must be an RFC 3339 timestamp or a YYYY-MM-DD date",
  ),
).pipe(
  Schema.decodeTo(
    Schema.Date,
    SchemaTransformation.transform({ decode: toInstant, encode: (date: Date) => date.toISOString() }),
  ),
);
