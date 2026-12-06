"use client"

/**
 * @file opportunities-board.tsx
 * @module frontend/components/opportunities
 *
 * The crowdsourced career opportunities board. Anyone can post; a scholar's
 * post waits for a team leader. Team leaders see a review queue at the top.
 * Posts past their deadline fold into a small "expired" link at the bottom,
 * there only so a wrong deadline can be fixed.
 *
 * The board opens on the viewer's own fields (from their majors), so a
 * computer science major doesn't scroll past med school scholarships. Posts
 * open to all majors always show. `?field=` in the URL picks a field, which
 * is also how a developer previews another field.
 *
 * Mobile first: one column of cards, filters that wrap.
 */
import { useState, useTransition } from "react"
import { Check, ExternalLink, MapPin, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import {
  OPPORTUNITY_TYPES,
  type Opportunity,
  type OpportunityBoard,
  type OpportunityType,
} from "@css-atlas/shared/contracts/opportunities"
import { FIELDS, fieldLabel, isFieldId, type FieldId } from "@css-atlas/shared/fields"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { approveOpportunityAction, removeOpportunityAction } from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import {
  CLASS_YEAR_LABELS,
  TYPE_LABELS,
  WORK_MODE_LABELS,
  deadlineLabel,
  formatPay,
  matchesFields,
  matchesSearch,
} from "./format"
import { OpportunityFormDialog } from "./opportunity-form-dialog"

type Editing = { mode: "create" } | { mode: "edit"; opportunity: Opportunity } | null

const ALL = "all"
const MINE = "mine"
const FIELD_LABELS = FIELDS.map((field) => field.label)

/** "mine" (the viewer's fields), one field, or "all". */
type FieldChoice = typeof MINE | typeof ALL | FieldId

/** Undecided scholars are exploring, so they open on everything. */
function defaultFieldChoice(myFields: readonly FieldId[]): FieldChoice {
  return myFields.some((field) => field !== "undecided") ? MINE : ALL
}

function parseFieldChoice(value: string | undefined, myFields: readonly FieldId[]): FieldChoice {
  if (value === ALL || (value === MINE && myFields.length > 0)) return value
  if (value && isFieldId(value)) return value
  return defaultFieldChoice(myFields)
}

function fieldsFor(choice: FieldChoice, myFields: readonly FieldId[]): readonly FieldId[] | null {
  if (choice === ALL) return null
  if (choice === MINE) return myFields
  return [choice]
}

export function OpportunitiesBoard({ board, initialField }: { board: OpportunityBoard; initialField?: string }) {
  const [search, setSearch] = useState("")
  const [type, setType] = useState<OpportunityType | null>(null)
  const [field, setFieldState] = useState<FieldChoice>(() => parseFieldChoice(initialField, board.my_fields))
  const setField = (next: FieldChoice) => {
    setFieldState(next)
    // Keep the choice in the URL so a preview link can be shared or reloaded.
    const url = new URL(window.location.href)
    url.searchParams.set("field", next)
    window.history.replaceState(null, "", url)
  }
  const fieldFilter = fieldsFor(field, board.my_fields)
  const [showExpired, setShowExpired] = useState(false)
  const [editing, setEditing] = useState<Editing>(null)
  // A fresh form state each time the dialog opens.
  const [formKey, setFormKey] = useState(0)
  const openForm = (next: NonNullable<Editing>) => {
    setFormKey((k) => k + 1)
    setEditing(next)
  }
  const [removing, setRemoving] = useState<Opportunity | null>(null)

  const visible = board.opportunities.filter(
    (o) => matchesSearch(o, search) && (type === null || o.type === type) && matchesFields(o, fieldFilter),
  )
  const live = visible.filter((o) => !o.is_expired)
  const expired = visible.filter((o) => o.is_expired)
  const filtering = search.trim() !== "" || type !== null || field !== ALL

  const renderCard = (opportunity: Opportunity) => (
    <OpportunityCard
      key={opportunity.id}
      opportunity={opportunity}
      canReview={board.can_review}
      onEdit={() => openForm({ mode: "edit", opportunity })}
      onRemove={() => setRemoving(opportunity)}
    />
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Opportunities</h1>
          <p className="text-sm text-muted-foreground">
            Internships, fellowships, scholarships and more, shared by people in the program.
          </p>
        </div>
        <Button className="cursor-pointer" onClick={() => openForm({ mode: "create" })}>
          <Plus className="size-4" />
          Post opportunity
        </Button>
      </div>

      {board.pending.length > 0 ? (
        <PendingSection
          pending={board.pending}
          canReview={board.can_review}
          onEdit={(opportunity) => openForm({ mode: "edit", opportunity })}
          onRemove={setRemoving}
        />
      ) : null}

      <section aria-label="Filters" className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, organization, tags…"
          aria-label="Search opportunities"
          className="sm:max-w-xs"
        />
        <Select value={type ?? ALL} onValueChange={(value) => setType(value === ALL ? null : (value as OpportunityType))}>
          <SelectTrigger aria-label="Filter by type" className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            {OPPORTUNITY_TYPES.map((option) => (
              <SelectItem key={option} value={option}>
                {TYPE_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={field} onValueChange={(value) => setField(parseFieldChoice(value, board.my_fields))}>
          <SelectTrigger aria-label="Filter by field" className="w-full sm:w-72">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {board.my_fields.length > 0 ? (
              <SelectItem value={MINE}>My field: {board.my_fields.map(fieldLabel).join(" + ")}</SelectItem>
            ) : null}
            <SelectItem value={ALL}>All fields</SelectItem>
            {FIELDS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      {live.length > 0 ? (
        <div className="grid gap-3 lg:grid-cols-2">{live.map(renderCard)}</div>
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          {filtering
            ? "Nothing matches these filters. Try All fields."
            : "No opportunities yet. Know of one? Post it so everyone can find it."}
        </p>
      )}

      {expired.length > 0 ? (
        <div className="pt-4 text-center">
          <button
            type="button"
            className="cursor-pointer text-xs text-muted-foreground underline-offset-2 hover:underline"
            aria-expanded={showExpired}
            onClick={() => setShowExpired((v) => !v)}
          >
            {showExpired ? "Hide" : "Show"} {expired.length} past deadline
          </button>
          {showExpired ? (
            <div className="mt-3 grid gap-3 text-left opacity-70 lg:grid-cols-2">{expired.map(renderCard)}</div>
          ) : null}
        </div>
      ) : null}

      <OpportunityFormDialog
        key={formKey}
        open={editing !== null}
        opportunity={editing?.mode === "edit" ? editing.opportunity : null}
        majorOptions={FIELD_LABELS}
        canReview={board.can_review}
        onOpenChange={(isOpen) => !isOpen && setEditing(null)}
      />
      <RemoveOpportunityDialog opportunity={removing} onOpenChange={(isOpen) => !isOpen && setRemoving(null)} />
    </div>
  )
}

function PendingSection({
  pending,
  canReview,
  onEdit,
  onRemove,
}: {
  pending: readonly Opportunity[]
  canReview: boolean
  onEdit: (opportunity: Opportunity) => void
  onRemove: (opportunity: Opportunity) => void
}) {
  const [busy, startTransition] = useTransition()
  const approve = (opportunity: Opportunity) =>
    startTransition(async () => {
      const result = await approveOpportunityAction(opportunity.id)
      if ("error" in result) toast.error(`Couldn't approve: ${result.error}`)
      else toast.success(`"${opportunity.title}" is live`)
    })

  return (
    <section aria-labelledby="pending-heading" className="rounded-lg border border-amber-300/60 bg-amber-50/50 p-3 dark:border-amber-500/30 dark:bg-amber-950/20">
      <h2 id="pending-heading" className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {canReview ? "Needs review" : "Waiting for review"}
        <span className="ml-1.5 tabular-nums">({pending.length})</span>
      </h2>
      <div className="space-y-3">
        {pending.map((opportunity) => (
          <OpportunityCard
            key={opportunity.id}
            opportunity={opportunity}
            canReview={canReview}
            onEdit={() => onEdit(opportunity)}
            onRemove={() => onRemove(opportunity)}
            footer={
              canReview ? (
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    className="cursor-pointer"
                    disabled={busy}
                    onClick={() => approve(opportunity)}
                  >
                    <Check className="size-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="cursor-pointer"
                    disabled={busy}
                    onClick={() => onRemove(opportunity)}
                  >
                    <X className="size-4" />
                    Reject
                  </Button>
                </div>
              ) : null
            }
          />
        ))}
      </div>
    </section>
  )
}

function OpportunityCard({
  opportunity,
  canReview,
  onEdit,
  onRemove,
  footer,
}: {
  opportunity: Opportunity
  canReview: boolean
  onEdit: () => void
  onRemove: () => void
  footer?: React.ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const pay = formatPay(opportunity)
  const deadline = deadlineLabel(opportunity)
  const canEdit = opportunity.is_mine
  const canRemove = opportunity.is_mine || canReview
  const place = [opportunity.location, opportunity.work_mode ? WORK_MODE_LABELS[opportunity.work_mode] : null]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card className="gap-0 py-0">
      <CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium leading-snug break-words">{opportunity.title}</p>
            <p className="text-sm text-muted-foreground break-words">{opportunity.organization}</p>
          </div>
          {canEdit || canRemove ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="-mr-2 -mt-1 size-8 shrink-0 cursor-pointer">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Manage {opportunity.title}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit ? (
                  <DropdownMenuItem onSelect={onEdit}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                ) : null}
                {canRemove ? (
                  <DropdownMenuItem onSelect={onRemove} className="text-destructive focus:text-destructive">
                    <Trash2 className="size-4" />
                    Remove
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="font-normal">
            {TYPE_LABELS[opportunity.type]}
          </Badge>
          {deadline ? (
            <Badge variant="outline" className={cn("font-normal", opportunity.is_expired && "text-muted-foreground")}>
              {deadline}
            </Badge>
          ) : null}
          {pay ? (
            <Badge variant="outline" className="font-normal">
              {pay}
            </Badge>
          ) : null}
        </div>

        {place ? (
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            {place}
          </p>
        ) : null}

        <p className="text-xs text-muted-foreground">
          {opportunity.majors.length > 0 ? opportunity.majors.join(", ") : "All majors"}
          {opportunity.class_years.length > 0
            ? ` · ${opportunity.class_years.map((y) => CLASS_YEAR_LABELS[y]).join(", ")}`
            : null}
        </p>

        {opportunity.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {opportunity.tags.map((tag) => (
              <span key={tag} className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}

        {opportunity.description ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className={cn(
              "block w-full cursor-pointer text-left text-sm text-muted-foreground whitespace-pre-line break-words",
              !expanded && "line-clamp-2",
            )}
            aria-expanded={expanded}
          >
            {opportunity.description}
          </button>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button asChild variant="outline" size="sm">
            <a href={opportunity.link} target="_blank" rel="noopener noreferrer">
              Open link
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
          {opportunity.posted_by_name || opportunity.is_mine ? (
            <span className="text-xs text-muted-foreground">
              Shared by {opportunity.is_mine ? "you" : opportunity.posted_by_name}
            </span>
          ) : null}
        </div>

        {footer}
      </CardContent>
    </Card>
  )
}

function RemoveOpportunityDialog({
  opportunity,
  onOpenChange,
}: {
  opportunity: Opportunity | null
  onOpenChange: (open: boolean) => void
}) {
  const [pending, startTransition] = useTransition()
  const rejecting = opportunity?.status === "pending" && !opportunity.is_mine

  const remove = () => {
    if (!opportunity) return
    startTransition(async () => {
      const result = await removeOpportunityAction(opportunity.id)
      if ("error" in result) {
        toast.error(`Couldn't remove: ${result.error}`)
        return
      }
      toast.success(rejecting ? "Post rejected" : "Opportunity removed")
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={opportunity !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>{rejecting ? "Reject this post?" : "Remove this opportunity?"}</DialogTitle>
          <DialogDescription>
            &ldquo;{opportunity?.title}&rdquo; will be taken off the board.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" disabled={pending} className="cursor-pointer" onClick={remove}>
            {pending ? "Removing…" : rejecting ? "Reject" : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
