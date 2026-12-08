/**
 * @file web-vitals-route.ts
 * @module frontend/lib
 *
 * Turns a pathname into a route pattern for Web Vitals, so ids never reach the
 * metrics table and pages group by template: /dashboard/mentee/123456789 →
 * /dashboard/mentee/:id.
 */

/** A path segment that is an id rather than a page name: digits, a UUID, or a long token with a digit in it. */
const ID_SEGMENT = /^(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|(?=.*\d)[A-Za-z0-9_-]{16,})$/i;

export function webVitalsRoute(pathname: string): string {
  const pattern = pathname
    .split("/")
    .map((segment) => (ID_SEGMENT.test(segment) ? ":id" : segment))
    .join("/");
  return (pattern || "/").slice(0, 200);
}
