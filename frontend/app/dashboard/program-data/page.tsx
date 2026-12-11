import { Download } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listProgramDataSemesters } from "@/lib/server/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Program Data | CSS Atlas",
  description: "Download a semester of program-health data for College Success Scholars",
};

const INCLUDED = [
  "Front desk, study session and room traffic sign-ins",
  "Daily minutes and weekly hours completion per scholar, with excuses",
  "MCF, WAHF and WPL form submissions",
  "AM/PM checklists",
  "Tutoring sessions, enrollments and tutor reports",
  "Career outcomes, the roster and mentor/mentee pairs",
];

export default async function ProgramDataPage() {
  const semesters = await listProgramDataSemesters();
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-destructive text-xs font-semibold tracking-wide uppercase">
          Confidential student information
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Program Data</h1>
        <p className="text-muted-foreground text-sm">
          Download everything Atlas tracked in a semester as a zip of spreadsheets (CSV), one file per source.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Semesters</CardTitle>
          <CardDescription>Includes: {INCLUDED.join("; ")}. A README in the zip describes each file.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {semesters.length === 0 && <p className="text-muted-foreground text-sm">No semesters yet.</p>}
          {semesters.map((semester) => (
            <div key={semester.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="space-y-0.5">
                <p className="flex items-center gap-2 font-medium">
                  {semester.name}
                  {semester.isActive && <Badge variant="secondary">Current</Badge>}
                </p>
                <p className="text-muted-foreground text-sm tabular-nums">
                  {semester.startDate} to {semester.endDate}
                </p>
              </div>
              <Button asChild variant="outline">
                <a href={`/api/program-data/semesters/${semester.id}/export`} download>
                  <Download />
                  Download data
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
