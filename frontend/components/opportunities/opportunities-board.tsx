"use client"

/**
 * @file opportunities-board.tsx
 * @module frontend/components/opportunities
 *
 * The crowdsourced career opportunities board. Anyone can post; a scholar's
 * post waits for a team leader. Team leaders see a review queue at the top.
 * Posts past their deadline fold into a small "past deadline" link at the
 * bottom, there only so a wrong deadline can be fixed.
 *
 * One list, ordered for the viewer by the backend (shared/opportunity-relevance):
 * what CSS scholars got into, their industries and majors, nearness to campus,
 * class year, timing. Each card says why in one line. Three optional questions
 * sharpen the order. The layout follows the five behavior principles in the
 * Dec 2026 UX doc: a 5-element card, details behind one tap, one chip row.
 *
 * `?field=` in the URL picks a field, which is how a developer previews one.
 * Mobile first: one column of cards.
 */
import { useState, useTransition } from "react"
import { Check, ExternalLink, MoreHorizontal, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import {
  OPPORTUNITY_TYPES,
  type Opportunity,
  type OpportunityBoard,
  type OpportunityType,
} from "@css-atlas/shared/contracts/opportunities"
import { FIELDS, isFieldId, type FieldId } from "@css-atlas/shared/fields"
import { INDUSTRIES, industryLabel, type IndustryId } from "@css-atlas/shared/industries"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useViewedOpportunities } from "@/hooks/use-viewed-opportunities"
import {
  approveOpportunityAction,
  removeOpportunityAction,
  reportOpportunityOutcomeAction,
  saveOpportunityPreferencesAction,
} from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import {
  CLASS_YEAR_LABELS,
  EXPERIENCE_LABELS,
  TYPE_LABELS,
  WORK_MODE_LABELS,
  deadlineLabel,
  formatPay,
  logoUrl,
  matchesFields,
  matchesSearch,
  summaryOf,
} from "./format"
import { OpportunityFormDialog } from "./opportunity-form-dialog"
import { PreferencesFlow, answeredCount } from "./preferences-flow"

type Editing = { mode: "create" } | { mode: "edit"; opportunity: Opportunity } | null

const ALL = "all"
const MINE = "mine"
const FIELD_LABELS = FIELDS.map((field) => field.label)

type Sort = "relevance" | "newest" | "deadline"
const SORT_LABELS: Record<Sort, string> = { relevance: "Most relevant", newest: "Newest", deadline: "Deadline" }

/** "mine" (the viewer's fields), one field, or "all" (the default: relevance does the ordering). */
type FieldChoice = typeof MINE | typeof ALL | FieldId

function parseFieldChoice(value: string | undefined, myFields: readonly FieldId[]): FieldChoice {
  if (value === ALL || (value === MINE && myFields.length > 0)) return value
  if (value && isFieldId(value)) return value
  return ALL
}

function fieldsFor(choice: FieldChoice, myFields: readonly FieldId[]): readonly FieldId[] | null {
  if (choice === ALL) return null
  if (choice === MINE) return myFields
  return [choice]
}

function byNewest(a: Opportunity, b: Opportunity) {
  return b.created_at.localeCompare(a.created_at)
}

function byDeadline(a: Opportunity, b: Opportunity) {
  if (a.deadline === b.deadline) return 0
  if (a.deadline === null) return 1
  if (b.deadline === null) return -1
  return a.deadline < b.deadline ? -1 : 1
}

export function OpportunitiesBoard({ board, initialField }: { board: OpportunityBoard; initialField?: string }) {
  const [search, setSearch] = useState("")
  const [newOnly, setNewOnly] = useState(false)
  const [noExperience, setNoExperience] = useState(false)
  const [sort, setSort] = useState<Sort>("relevance")
  const [type, setType] = useState<OpportunityType | null>(null)
  const [industry, setIndustry] = useState<IndustryId | null>(null)
  const [field, setFieldState] = useState<FieldChoice>(() => parseFieldChoice(initialField, board.my_fields))
  const setField = (next: FieldChoice) => {
    setFieldState(next)
    // Keep the choice in the URL so a preview link can be shared or reloaded.
    const url = new URL(window.location.href)
    url.searchParams.set("field", next)
    window.history.replaceState(null, "", url)
  }
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [showExpired, setShowExpired] = useState(false)
  const [editing, setEditing] = useState<Editing>(null)
  // A fresh form state each time a dialog opens.
  const [formKey, setFormKey] = useState(0)
  const openForm = (next: NonNullable<Editing>) => {
    setFormKey((k) => k + 1)
    setEditing(next)
  }
  const [removing, setRemoving] = useState<Opportunity | null>(null)
  const [details, setDetails] = useState<Opportunity | null>(null)
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [preferencesKey, setPreferencesKey] = useState(0)
  const openPreferences = () => {
    setPreferencesKey((k) => k + 1)
    setPreferencesOpen(true)
  }
  const { viewed, markViewed } = useViewedOpportunities()

  const openDetails = (opportunity: Opportunity) => {
    markViewed(opportunity.id)
    setDetails(opportunity)
  }

  const fieldFilter = fieldsFor(field, board.my_fields)
  const live = board.opportunities.filter((o) => !o.is_expired)
  const newCount = live.filter((o) => o.is_new).length
  const searching = search.trim() !== ""
  const filterCount = [type !== null, industry !== null, field !== ALL, sort !== "relevance"].filter(Boolean).length
  const filtering = searching || newOnly || noExperience || filterCount > 0

  const matches = (o: Opportunity) =>
    matchesSearch(o, search) &&
    (!newOnly || o.is_new) &&
    (!noExperience || o.experience_required === "none") &&
    (type === null || o.type === type) &&
    (industry === null || o.industries.includes(industry)) &&
    matchesFields(o, fieldFilter)

  // Posts closed to the viewer's class year leave the relevance order, but a search still finds them.
  const visible = live
    .filter(matches)
    .filter((o) => sort !== "relevance" || searching || !o.relevance.gated)
  const ordered =
    sort === "newest" ? [...visible].sort(byNewest) : sort === "deadline" ? [...visible].sort(byDeadline) : visible
  const expired = board.opportunities.filter((o) => o.is_expired && matches(o))

  const clearFilters = () => {
    setNewOnly(false)
    setNoExperience(false)
    setType(null)
    setIndustry(null)
    setSort("relevance")
    if (field !== ALL) setField(ALL)
  }

  const renderCard = (opportunity: Opportunity) => (
    <OpportunityCard
      key={opportunity.id}
      opportunity={opportunity}
      canReview={board.can_review}
      viewed={viewed.includes(opportunity.id)}
      showReason={sort === "relevance"}
      onOpen={() => openDetails(opportunity)}
      onEdit={() => openForm({ mode: "edit", opportunity })}
      onRemove={() => setRemoving(opportunity)}
    />
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Opportunities</h1>
        <Button aria-label="Post opportunity" className="cursor-pointer" onClick={() => openForm({ mode: "create" })}>
          <Plus className="size-4" />
          Post
        </Button>
      </div>

      {board.pending.length > 0 ? (
        <PendingSection
          pending={board.pending}
          canReview={board.can_review}
          onOpen={openDetails}
          onEdit={(opportunity) => openForm({ mode: "edit", opportunity })}
          onRemove={setRemoving}
        />
      ) : null}

      {!board.preferences.completed ? (
        <PreferencesPrompt
          answered={answeredCount(board.preferences)}
          onStart={openPreferences}
          onDismiss={() =>
            void saveOpportunityPreferencesAction({ ...board.preferences, completed: true }).then((result) => {
              if ("error" in result) toast.error(`Couldn't save: ${result.error}`)
            })
          }
        />
      ) : null}

      <section aria-label="Filters" className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search opportunities"
            aria-label="Search opportunities"
            className="pl-9 sm:max-w-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip pressed={newOnly} onClick={() => setNewOnly((v) => !v)}>
            New ({newCount})
          </FilterChip>
          <FilterChip pressed={noExperience} onClick={() => setNoExperience((v) => !v)}>
            No experience required
          </FilterChip>
          <FilterChip pressed={filterCount > 0} onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="size-3.5" />
            Filters{filterCount > 0 ? ` (${filterCount})` : ""}
          </FilterChip>
          {board.preferences.completed ? (
            <button
              type="button"
              onClick={openPreferences}
              className="ml-auto cursor-pointer text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              Edit preferences
            </button>
          ) : null}
        </div>
      </section>

      {ordered.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">{ordered.map(renderCard)}</div>
      ) : (
        <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          {filtering ? (
            <>
              Nothing matches these filters.{" "}
              <button type="button" className="cursor-pointer underline" onClick={clearFilters}>
                Clear filters
              </button>
            </>
          ) : (
            "No opportunities yet. Know of one? Post it so everyone can find it."
          )}
        </div>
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
            <div className="mt-3 grid grid-cols-1 gap-2 text-left opacity-70 lg:grid-cols-2">{expired.map(renderCard)}</div>
          ) : null}
        </div>
      ) : null}

      <FiltersSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        sort={sort}
        onSort={setSort}
        industry={industry}
        onIndustry={setIndustry}
        field={field}
        onField={setField}
        myFields={board.my_fields}
        type={type}
        onType={setType}
        onClear={clearFilters}
      />

      <DetailsSheet
        opportunity={details}
        onOpenChange={(isOpen) => !isOpen && setDetails(null)}
      />

      <PreferencesFlow
        key={`preferences-${preferencesKey}`}
        open={preferencesOpen}
        preferences={board.preferences}
        opportunities={live}
        onOpenChange={setPreferencesOpen}
      />

      <OpportunityFormDialog
        key={`form-${formKey}`}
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

function FilterChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm transition-colors",
        pressed ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
      )}
    >
      {children}
    </button>
  )
}

function PreferencesPrompt({
  answered,
  onStart,
  onDismiss,
}: {
  answered: number
  onStart: () => void
  onDismiss: () => void
}) {
  return (
    <section
      aria-labelledby="preferences-prompt"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3"
    >
      <div className="min-w-0">
        <p id="preferences-prompt" className="text-sm font-medium">
          Put the opportunities that fit you first
        </p>
        <p className="text-xs text-muted-foreground">
          {answered > 0 ? `${answered} of 3 questions answered` : "3 quick questions, all optional"}
        </p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" className="cursor-pointer" onClick={onDismiss}>
          Not now
        </Button>
        <Button size="sm" className="cursor-pointer" onClick={onStart}>
          {answered > 0 ? "Continue" : "Start"}
        </Button>
      </div>
    </section>
  )
}

function OrgLogo({ opportunity, size = "sm" }: { opportunity: Opportunity; size?: "sm" | "lg" }) {
  const src = logoUrl(opportunity.link)
  return (
    <Avatar aria-hidden className={cn("rounded-md", size === "lg" ? "size-10 text-base" : "size-8 text-sm")}>
      {src ? <AvatarImage src={src} alt="" className="rounded-md border bg-white object-contain p-1" /> : null}
      <AvatarFallback className="rounded-md font-semibold text-muted-foreground">
        {opportunity.organization.trim().charAt(0).toUpperCase() || "?"}
      </AvatarFallback>
    </Avatar>
  )
}

function PendingSection({
  pending,
  canReview,
  onOpen,
  onEdit,
  onRemove,
}: {
  pending: readonly Opportunity[]
  canReview: boolean
  onOpen: (opportunity: Opportunity) => void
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
      <div className="space-y-2">
        {pending.map((opportunity) => (
          <OpportunityCard
            key={opportunity.id}
            opportunity={opportunity}
            canReview={canReview}
            viewed={false}
            showReason={false}
            onOpen={() => onOpen(opportunity)}
            onEdit={() => onEdit(opportunity)}
            onRemove={() => onRemove(opportunity)}
            footer={
              canReview ? (
                <div className="flex gap-2 px-3 pb-3">
                  <Button size="sm" className="cursor-pointer" disabled={busy} onClick={() => approve(opportunity)}>
                    <Check className="size-4" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" className="cursor-pointer" disabled={busy} onClick={() => onRemove(opportunity)}>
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

/**
 * At most five things: logo with title and org, a one-line summary, a meta
 * row (type · deadline · New), and one line saying why it's suggested.
 * The whole card opens the details sheet.
 */
function OpportunityCard({
  opportunity,
  canReview,
  viewed,
  showReason,
  onOpen,
  onEdit,
  onRemove,
  footer,
}: {
  opportunity: Opportunity
  canReview: boolean
  viewed: boolean
  showReason: boolean
  onOpen: () => void
  onEdit: () => void
  onRemove: () => void
  footer?: React.ReactNode
}) {
  const deadline = deadlineLabel(opportunity)
  const summary = summaryOf(opportunity.description)
  const canEdit = opportunity.is_mine
  const canRemove = opportunity.is_mine || canReview
  const reasons = opportunity.relevance.reasons.filter((reason) => reason !== "New").slice(0, 2)

  return (
    <Card className={cn("relative min-w-0 gap-0 py-0 transition-colors hover:bg-accent/40", viewed && "opacity-70")}>
      <CardContent className="p-0">
        <button
          type="button"
          onClick={onOpen}
          className="flex w-full cursor-pointer items-start gap-3 p-3 pr-10 text-left"
        >
          <OrgLogo opportunity={opportunity} />
          <span className="min-w-0 flex-1 space-y-0.5">
            <span className="block font-medium leading-snug break-words">{opportunity.title}</span>
            <span className="block truncate text-sm text-muted-foreground">{opportunity.organization}</span>
            {summary ? <span className="block truncate text-sm">{summary}</span> : null}
            <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
              <span>{TYPE_LABELS[opportunity.type]}</span>
              {deadline ? <span>· {deadline}</span> : null}
              {opportunity.is_new ? (
                <Badge className="h-4 px-1.5 text-[10px] font-medium">New</Badge>
              ) : null}
              {viewed ? <span>· Viewed</span> : null}
            </span>
            {showReason && reasons.length > 0 ? (
              <span
                className={cn(
                  "block truncate text-xs font-medium",
                  opportunity.relevance.exploration ? "text-violet-700 dark:text-violet-300" : "text-emerald-700 dark:text-emerald-300",
                )}
              >
                {reasons.join(" · ")}
              </span>
            ) : null}
          </span>
        </button>
        {canEdit || canRemove ? (
          <div className="absolute top-2 right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8 cursor-pointer">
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
          </div>
        ) : null}
        {footer}
      </CardContent>
    </Card>
  )
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="text-sm">{children}</div>
    </section>
  )
}

/** Everything the card leaves out, in the order a scholar decides: what, who, details, then Apply. */
function DetailsSheet({
  opportunity,
  onOpenChange,
}: {
  opportunity: Opportunity | null
  onOpenChange: (open: boolean) => void
}) {
  const [reporting, startTransition] = useTransition()
  const [reported, setReported] = useState<number | null>(null)
  if (!opportunity) return <Sheet open={false} onOpenChange={onOpenChange} />

  const pay = formatPay(opportunity)
  const deadline = deadlineLabel(opportunity)
  const place = [opportunity.location, opportunity.work_mode ? WORK_MODE_LABELS[opportunity.work_mode] : null]
    .filter(Boolean)
    .join(" · ")
  const who = [
    opportunity.experience_required ? EXPERIENCE_LABELS[opportunity.experience_required] : null,
    opportunity.class_years.length > 0 ? opportunity.class_years.map((y) => CLASS_YEAR_LABELS[y]).join(", ") : null,
    opportunity.majors.length > 0 ? opportunity.majors.join(", ") : "All majors",
  ].filter(Boolean)
  const reasons = opportunity.relevance.reasons

  const reportIn = () =>
    startTransition(async () => {
      const result = await reportOpportunityOutcomeAction(opportunity.id)
      if ("error" in result) {
        toast.error(`Couldn't record that: ${result.error}`)
        return
      }
      setReported(opportunity.id)
      toast.success("Congratulations! This helps the next scholar find it.")
    })

  return (
    <Sheet open onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90dvh] gap-0 overflow-y-auto sm:mx-auto sm:max-w-xl sm:rounded-t-lg">
        <SheetHeader className="flex-row items-start gap-3 pr-10">
          <OrgLogo opportunity={opportunity} size="lg" />
          <div className="min-w-0 space-y-0.5">
            <SheetTitle className="leading-snug">{opportunity.title}</SheetTitle>
            <SheetDescription>
              {opportunity.organization} · {TYPE_LABELS[opportunity.type]}
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-2">
          {reasons.length > 0 ? (
            <DetailSection title="Why you're seeing this">
              <ul className="flex flex-wrap gap-1.5">
                {reasons.map((reason) => (
                  <li key={reason}>
                    <Badge variant="secondary" className="font-normal">
                      {reason}
                    </Badge>
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {opportunity.description ? (
            <DetailSection title="What it is">
              <p className="whitespace-pre-line break-words">{opportunity.description}</p>
            </DetailSection>
          ) : null}

          <DetailSection title="Who it's for">
            <p>{who.join(" · ")}</p>
            {opportunity.industries.length > 0 ? (
              <p className="text-muted-foreground">{opportunity.industries.map(industryLabel).join(", ")}</p>
            ) : null}
          </DetailSection>

          {deadline || pay || place ? (
            <DetailSection title="Details">
              <ul className="space-y-0.5">
                {deadline ? <li>{deadline}</li> : null}
                {pay ? <li>{pay}</li> : null}
                {place ? <li>{place}</li> : null}
              </ul>
            </DetailSection>
          ) : null}
        </div>

        <div className="sticky bottom-0 space-y-2 border-t bg-background p-4">
          <Button asChild className="w-full cursor-pointer">
            <a href={opportunity.link} target="_blank" rel="noopener noreferrer">
              Apply or learn more
              <ExternalLink className="size-4" />
            </a>
          </Button>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              {opportunity.posted_by_name || opportunity.is_mine
                ? `Shared by ${opportunity.is_mine ? "you" : opportunity.posted_by_name}`
                : null}
            </span>
            {reported === opportunity.id ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <Check className="size-3.5" />
                Recorded. Congrats!
              </span>
            ) : (
              <button
                type="button"
                disabled={reporting}
                onClick={reportIn}
                className="cursor-pointer underline-offset-2 hover:underline"
              >
                I got in
              </button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function FiltersSheet({
  open,
  onOpenChange,
  sort,
  onSort,
  industry,
  onIndustry,
  field,
  onField,
  myFields,
  type,
  onType,
  onClear,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  sort: Sort
  onSort: (sort: Sort) => void
  industry: IndustryId | null
  onIndustry: (industry: IndustryId | null) => void
  field: FieldChoice
  onField: (field: FieldChoice) => void
  myFields: readonly FieldId[]
  type: OpportunityType | null
  onType: (type: OpportunityType | null) => void
  onClear: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto sm:mx-auto sm:max-w-xl sm:rounded-t-lg">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Nothing is filtered by default. The list is already ordered for you.</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4">
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Sort</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SORT_LABELS) as Sort[]).map((option) => (
                <FilterChip key={option} pressed={sort === option} onClick={() => onSort(option)}>
                  {SORT_LABELS[option]}
                </FilterChip>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Industry</p>
            <Select value={industry ?? ALL} onValueChange={(value) => onIndustry(value === ALL ? null : (value as IndustryId))}>
              <SelectTrigger aria-label="Filter by industry" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All industries</SelectItem>
                {INDUSTRIES.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Majors</p>
            <Select value={field} onValueChange={(value) => onField(parseFieldChoice(value, myFields))}>
              <SelectTrigger aria-label="Filter by field" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All majors</SelectItem>
                {myFields.length > 0 ? <SelectItem value={MINE}>My majors only</SelectItem> : null}
                {FIELDS.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Type</p>
            <Select value={type ?? ALL} onValueChange={(value) => onType(value === ALL ? null : (value as OpportunityType))}>
              <SelectTrigger aria-label="Filter by type" className="w-full">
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
          </div>
        </div>
        <div className="flex gap-2 p-4">
          <Button variant="outline" className="flex-1 cursor-pointer" onClick={onClear}>
            Clear
          </Button>
          <Button className="flex-1 cursor-pointer" onClick={() => onOpenChange(false)}>
            Show results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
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
