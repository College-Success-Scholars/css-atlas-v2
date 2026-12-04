"use client"

/**
 * @file assignment-dialogs.tsx
 * @module frontend/components/assignments
 *
 * Create/edit and archive dialogs for assignment managers (developers, which
 * includes the Program Coordinator). Full screen on phones.
 */
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { validate } from "@css-atlas/shared/contract"
import { assignmentInput, type Assignment } from "@css-atlas/shared/contracts/assignments"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { archiveAssignmentAction, createAssignmentAction, updateAssignmentAction } from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import { formatTeam } from "./format"

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  form_url: "Form link",
  message: "Message",
  due_date: "Due date",
  audience_teams: "Teams",
}

/** Full screen on phones, a centered dialog from `sm` up. */
const RESPONSIVE_DIALOG =
  "h-[100dvh] max-w-none content-start overflow-y-auto rounded-none sm:h-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-lg"

export function AssignmentFormDialog({
  open,
  assignment,
  availableTeams,
  onOpenChange,
}: {
  open: boolean
  /** Null when creating. */
  assignment: Assignment | null
  availableTeams: readonly string[]
  onOpenChange: (open: boolean) => void
}) {
  const [title, setTitle] = useState(assignment?.title ?? "")
  const [formUrl, setFormUrl] = useState(assignment?.form_url ?? "")
  const [message, setMessage] = useState(assignment?.message ?? "")
  const [dueDate, setDueDate] = useState(assignment?.due_date ?? "")
  const [audience, setAudience] = useState<"all" | "teams">(
    assignment && assignment.audience_teams.length > 0 ? "teams" : "all",
  )
  const [teams, setTeams] = useState<readonly string[]>(assignment?.audience_teams ?? [])
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // Keep a team that is on the assignment even if no profile lists it any more.
  const teamOptions = [...new Set([...availableTeams, ...teams])].sort()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (audience === "teams" && teams.length === 0) {
      setError("Pick at least one team, or send it to all TLs.")
      return
    }
    const input = {
      title,
      form_url: formUrl,
      message: message || null,
      due_date: dueDate || null,
      audience_teams: audience === "all" ? [] : teams,
    }
    const parsed = validate(assignmentInput, input)
    if (!parsed.ok) {
      setError(`${FIELD_LABELS[parsed.field] ?? parsed.field} ${parsed.message}`)
      return
    }
    setError(null)
    startTransition(async () => {
      const result = assignment
        ? await updateAssignmentAction(assignment.id, input)
        : await createAssignmentAction(input)
      if ("error" in result) {
        setError(result.error)
        return
      }
      toast.success(assignment ? "Assignment updated" : "Assignment sent")
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={RESPONSIVE_DIALOG}>
        <DialogHeader className="text-left">
          <DialogTitle>{assignment ? "Edit assignment" : "New assignment"}</DialogTitle>
          <DialogDescription>
            It shows on each team leader&apos;s Personal page until they check it off.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="assignment-title">Title</Label>
            <Input
              id="assignment-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Winter retreat sign-up"
              maxLength={200}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="assignment-url">Form link</Label>
            <Input
              id="assignment-url"
              type="url"
              inputMode="url"
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder="https://forms.gle/…"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="assignment-message">
              Message <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <textarea
              id="assignment-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={2000}
              className="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
              placeholder="Please fill this out by Friday."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="assignment-due">
              Due date <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="assignment-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">Send to</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["all", "teams"] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={audience === value ? "default" : "outline"}
                  className="cursor-pointer"
                  aria-pressed={audience === value}
                  onClick={() => setAudience(value)}
                >
                  {value === "all" ? "All TLs" : "Specific teams"}
                </Button>
              ))}
            </div>
            {audience === "teams" ? (
              teamOptions.length > 0 ? (
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {teamOptions.map((team) => {
                    const id = `assignment-team-${team}`
                    return (
                      <label
                        key={team}
                        htmlFor={id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 hover:bg-accent"
                      >
                        <Checkbox
                          id={id}
                          checked={teams.includes(team)}
                          onCheckedChange={(checked) =>
                            setTeams((current) =>
                              checked === true ? [...current, team] : current.filter((t) => t !== team),
                            )
                          }
                        />
                        <span className="text-sm">{formatTeam(team)}</span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No teams are set on any profile yet.</p>
              )
            ) : null}
          </fieldset>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} className={cn("cursor-pointer", pending && "opacity-70")}>
              {pending ? "Saving…" : assignment ? "Save" : "Send"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ArchiveAssignmentDialog({
  assignment,
  onOpenChange,
}: {
  assignment: Assignment | null
  onOpenChange: (open: boolean) => void
}) {
  const [pending, startTransition] = useTransition()

  const archive = () => {
    if (!assignment) return
    startTransition(async () => {
      const result = await archiveAssignmentAction(assignment.id)
      if ("error" in result) {
        toast.error(`Couldn't archive: ${result.error}`)
        return
      }
      toast.success("Assignment archived")
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={assignment !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>Archive this assignment?</DialogTitle>
          <DialogDescription>
            &ldquo;{assignment?.title}&rdquo; will disappear from every team leader&apos;s Personal page.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" disabled={pending} className="cursor-pointer" onClick={archive}>
            {pending ? "Archiving…" : "Archive"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
