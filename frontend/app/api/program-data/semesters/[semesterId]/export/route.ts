/**
 * Same-origin proxy for GET /api/program-data/semesters/:semesterId/export,
 * so the download link never calls Express from the browser (see the hours
 * benchmark PDF route for why).
 */
import { downloadEndpoint } from "@/lib/server/api-client";
import * as programData from "@css-atlas/shared/contracts/program-data";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(_request: NextRequest, { params }: { params: Promise<{ semesterId: string }> }) {
  const { semesterId } = await params;
  try {
    const upstream = await downloadEndpoint(programData.exportSemester, { params: { semesterId } });
    const headers = new Headers({ "Cache-Control": "no-store, max-age=0" });
    for (const name of ["Content-Type", "Content-Disposition"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new NextResponse(upstream.body, { status: upstream.status, headers });
  } catch {
    return NextResponse.json({ error: "Export failed. Please try again." }, { status: 503 });
  }
}
