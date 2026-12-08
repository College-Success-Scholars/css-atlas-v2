/**
 * Same-origin intake for Web Vitals beacons (components/metrics/web-vitals-reporter.tsx).
 *
 * sendBeacon cannot add an Authorization header, so the browser posts here
 * with its cookies and this route forwards to the backend with the session
 * token. Always answers 204: a beacon has nobody to read an error, and a
 * signed-out visitor's samples are simply dropped (the backend requires auth).
 */
import { NextRequest } from "next/server";
import { reportWebVitals, type WebVitalSample } from "@css-atlas/shared/contracts/metrics";
import { callEndpoint } from "@/lib/server/api-client";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { samples?: unknown };
    if (Array.isArray(body.samples) && body.samples.length > 0) {
      await callEndpoint(reportWebVitals, { body: { samples: body.samples as WebVitalSample[] } });
    }
  } catch {
    // Dropped on purpose; see the file comment.
  }
  return new Response(null, { status: 204 });
}
