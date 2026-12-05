/**
 * @file coverage-section.tsx
 * @module frontend/components/tutoring
 *
 * Coverage: for each course a scholar needs, how many scholars need it and
 * how many tutors cover it. Courses nobody covers come first and are
 * highlighted.
 */
import type { CourseCoverage } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export function CoverageSection({ coverage }: { coverage: readonly CourseCoverage[] }) {
  return (
    <section aria-labelledby="tutoring-coverage" className="space-y-3">
      <h2 id="tutoring-coverage" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Coverage
      </h2>
      {coverage.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Nothing to cover yet.
        </p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead className="text-right">Scholars</TableHead>
                <TableHead className="text-right">Tutors (exact)</TableHead>
                <TableHead className="text-right">Tutors (dept)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coverage.map((row) => {
                const uncovered = row.tutors_exact + row.tutors_department === 0
                return (
                  <TableRow key={row.course} className={cn(uncovered && "bg-destructive/10")}>
                    <TableCell className="font-medium">
                      {row.course}
                      {uncovered ? (
                        <Badge variant="destructive" className="ml-2 font-normal">
                          No tutor
                        </Badge>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{row.scholars_needing}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.tutors_exact}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.tutors_department}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  )
}
