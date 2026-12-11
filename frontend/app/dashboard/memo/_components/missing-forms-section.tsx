import { CircleCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { MemoFormStatus, TeamLeaderPerformanceRow } from "@css-atlas/shared/contracts/memo"

type FormName = "WAHF" | "WPL" | "MCF"

export type MissingFormsRow = {
  leaderName: string
  forms: { form: FormName; incomplete: boolean }[]
}

const owes = (status: MemoFormStatus) => status === "missing" || status === "incomplete"

/** Team leaders who still owe a form this week, and which ones. Late counts as submitted. */
export function missingFormsRows(rows: readonly TeamLeaderPerformanceRow[]): MissingFormsRow[] {
  return rows
    .map((row) => {
      const statuses: [FormName, MemoFormStatus][] = [
        ["WAHF", row.wahf],
        ["WPL", row.wpl],
        ...(row.hasNoMentee ? [] : [["MCF", row.mcf] as [FormName, MemoFormStatus]]),
      ]
      return {
        leaderName: row.leaderName,
        forms: statuses
          .filter(([, status]) => owes(status))
          .map(([form, status]) => ({ form, incomplete: status === "incomplete" })),
      }
    })
    .filter((row) => row.forms.length > 0)
    .sort((left, right) => right.forms.length - left.forms.length || left.leaderName.localeCompare(right.leaderName))
}

type MissingFormsSectionProps = {
  rows: readonly TeamLeaderPerformanceRow[]
  /** The selected week is still in progress, so missing forms may not be due yet. */
  inProgress: boolean
}

export function MissingFormsSection({ rows, inProgress }: MissingFormsSectionProps) {
  const missing = missingFormsRows(rows)
  const title = inProgress && missing.length > 0 ? "Not in yet" : "Missing forms"

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 py-3">
        <CardTitle className="text-base font-semibold">
          {title}
        </CardTitle>
        {missing.length > 0 ? (
          <span className="text-muted-foreground text-xs">
            {missing.length} team leader{missing.length === 1 ? "" : "s"}
          </span>
        ) : null}
      </CardHeader>
      <CardContent className="border-t px-4 py-3">
        {missing.length === 0 ? (
          <p className="text-success-muted-foreground flex items-center gap-2 text-sm font-medium">
            <CircleCheck className="size-4" aria-hidden />
            All team leader forms are in.
          </p>
        ) : (
          <ul className="divide-y">
            {missing.map((row) => (
              <li key={row.leaderName} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-medium">{row.leaderName}</span>
                <span className="flex flex-wrap gap-1.5">
                  {row.forms.map(({ form, incomplete }) => (
                    <Badge key={form} variant={incomplete ? "warning" : "outline"} className={incomplete ? undefined : "border-destructive/40 text-destructive"}>
                      {incomplete ? `${form} incomplete` : form}
                    </Badge>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
