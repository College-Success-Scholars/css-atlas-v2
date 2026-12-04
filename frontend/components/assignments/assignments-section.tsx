"use client"

/**
 * @file assignments-section.tsx
 * @module frontend/components/assignments
 *
 * The Assignments block at the top of the Personal page: forms the Program
 * Coordinator sent, each with a private "done" checkbox. Managers (developers,
 * which includes the Program Coordinator) also create, edit and archive here.
 *
 * Mobile first: one column of cards, a large tap target on the checkbox, and
 * finished items folded away so the list stays short.
 */
import { useOptimistic, useState, useTransition } from "react"
import { ChevronDown, ChevronUp, ExternalLink, MoreHorizontal, Pencil, Plus, Archive } from "lucide-react"
import { toast } from "sonner"
import type { Assignment, AssignmentList } from "@css-atlas/shared/contracts/assignments"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { setAssignmentCompletionAction } from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import { AssignmentFormDialog, ArchiveAssignmentDialog } from "./assignment-dialogs"
import { formatDueDate, formatTeam } from "./format"

type Editing = { mode: "create" } | { mode: "edit"; assignment: Assignment } | null

export function AssignmentsSection({ list }: { list: AssignmentList }) {
  const [completedOverrides, setCompleted] = useOptimistic(
    new Map<string, boolean>(),
    (current, update: { id: string; completed: boolean }) => new Map(current).set(update.id, update.completed),
  )
  const [, startTransition] = useTransition()
  const [showDone, setShowDone] = useState(false)
  const [editing, setEditing] = useState<Editing>(null)
  // A fresh form state each time the dialog opens.
  const [formKey, setFormKey] = useState(0)
  const openForm = (next: NonNullable<Editing>) => {
    setFormKey((k) => k + 1)
    setEditing(next)
  }
  const [archiving, setArchiving] = useState<Assignment | null>(null)

  const withOverrides = list.assignments.map((a) => ({
    ...a,
    completed: completedOverrides.get(a.id) ?? a.completed,
  }))
  // A manager also sees assignments aimed at other teams; those are never "done" for them.
  const open = withOverrides.filter((a) => !(a.assigned_to_me && a.completed))
  const done = withOverrides.filter((a) => a.assigned_to_me && a.completed)

  if (!list.can_manage && withOverrides.length === 0) return null

  const toggle = (id: string, completed: boolean) =>
    startTransition(async () => {
      setCompleted({ id, completed })
      const result = await setAssignmentCompletionAction(id, completed)
      if ("error" in result) toast.error(`Couldn't update: ${result.error}`)
    })

  const renderCard = (assignment: Assignment) => (
    <AssignmentCard
      key={assignment.id}
      assignment={assignment}
      canManage={list.can_manage}
      onToggle={toggle}
      onEdit={() => openForm({ mode: "edit", assignment })}
      onArchive={() => setArchiving(assignment)}
    />
  )

  return (
    <section aria-labelledby="assignments-heading">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="assignments-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Assignments
          {open.length > 0 ? <span className="ml-1.5 tabular-nums">({open.length})</span> : null}
        </h2>
        {list.can_manage ? (
          <Button size="sm" className="cursor-pointer" onClick={() => openForm({ mode: "create" })}>
            <Plus className="size-4" />
            New assignment
          </Button>
        ) : null}
      </div>

      {open.length > 0 ? (
        <div className="space-y-3">{open.map(renderCard)}</div>
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          {list.can_manage ? "No active assignments. Create one to send it to team leaders." : "You're all caught up."}
        </p>
      )}

      {done.length > 0 ? (
        <div className="mt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 cursor-pointer text-muted-foreground"
            aria-expanded={showDone}
            onClick={() => setShowDone((v) => !v)}
          >
            {showDone ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            {showDone ? "Hide" : "Show"} {done.length} done
          </Button>
          {showDone ? <div className="mt-2 space-y-3">{done.map(renderCard)}</div> : null}
        </div>
      ) : null}

      {list.can_manage ? (
        <>
          <AssignmentFormDialog
            key={formKey}
            open={editing !== null}
            assignment={editing?.mode === "edit" ? editing.assignment : null}
            availableTeams={list.available_teams}
            onOpenChange={(isOpen) => !isOpen && setEditing(null)}
          />
          <ArchiveAssignmentDialog assignment={archiving} onOpenChange={(isOpen) => !isOpen && setArchiving(null)} />
        </>
      ) : null}
    </section>
  )
}

function AssignmentCard({
  assignment,
  canManage,
  onToggle,
  onEdit,
  onArchive,
}: {
  assignment: Assignment
  canManage: boolean
  onToggle: (id: string, completed: boolean) => void
  onEdit: () => void
  onArchive: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const checkboxId = `assignment-done-${assignment.id}`
  const done = assignment.assigned_to_me && assignment.completed

  return (
    <Card className={cn("py-0 gap-0", done && "opacity-70")}>
      <CardContent className="flex gap-3 p-4">
        {assignment.assigned_to_me ? (
          // The label pads the checkbox to a finger-sized tap target.
          <label htmlFor={checkboxId} className="-m-2 flex shrink-0 cursor-pointer items-start p-2">
            <Checkbox
              id={checkboxId}
              checked={assignment.completed}
              onCheckedChange={(checked) => onToggle(assignment.id, checked === true)}
              aria-label={`Mark "${assignment.title}" as done`}
              className="mt-0.5 size-5"
            />
          </label>
        ) : null}

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <p className={cn("font-medium leading-snug break-words", done && "line-through")}>{assignment.title}</p>
            {canManage ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="-mr-2 -mt-1 size-8 shrink-0 cursor-pointer">
                    <MoreHorizontal className="size-4" />
                    <span className="sr-only">Manage {assignment.title}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={onEdit}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onArchive} className="text-destructive focus:text-destructive">
                    <Archive className="size-4" />
                    Archive
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {assignment.due_date ? (
              <Badge
                variant={assignment.is_past_due && !done ? "destructive" : "secondary"}
                className="font-normal"
              >
                {assignment.is_past_due && !done ? "Past due · " : "Due "}
                {formatDueDate(assignment.due_date)}
              </Badge>
            ) : null}
            {assignment.audience_teams.length === 0 ? (
              canManage ? (
                <Badge variant="outline" className="font-normal">
                  All TLs
                </Badge>
              ) : null
            ) : (
              assignment.audience_teams.map((team) => (
                <Badge key={team} variant="outline" className="font-normal">
                  {formatTeam(team)}
                </Badge>
              ))
            )}
          </div>

          {assignment.message ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={cn(
                "block w-full cursor-pointer text-left text-sm text-muted-foreground whitespace-pre-line break-words",
                !expanded && "line-clamp-2",
              )}
              aria-expanded={expanded}
            >
              {assignment.message}
            </button>
          ) : null}

          <Button asChild variant="outline" size="sm" className="mt-1 w-full sm:w-auto">
            <a href={assignment.form_url} target="_blank" rel="noopener noreferrer">
              Open form
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
