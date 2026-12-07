"use client"

/**
 * @file opportunity-form-dialog.tsx
 * @module frontend/components/opportunities
 *
 * Post or edit an opportunity. Six inputs show up front: link, title,
 * organization, type (required), industries (prefilled from the text) and
 * experience needed. Everything else sits under "More details (optional)" so
 * posting stays quick. Full screen on phones.
 */
import { useState, useTransition } from "react"
import { ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { validate } from "@css-atlas/shared/contract"
import {
  CLASS_YEARS,
  EXPERIENCE_LEVELS,
  OPPORTUNITY_TYPES,
  PAY_UNITS,
  WORK_MODES,
  opportunityInput,
  type ClassYear,
  type ExperienceLevel,
  type Opportunity,
  type OpportunityType,
  type PayUnit,
  type WorkMode,
} from "@css-atlas/shared/contracts/opportunities"
import { INDUSTRIES, suggestIndustries, type IndustryId } from "@css-atlas/shared/industries"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createOpportunityAction, updateOpportunityAction } from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import { CLASS_YEAR_LABELS, EXPERIENCE_LABELS, PAY_UNIT_LABELS, TYPE_LABELS, WORK_MODE_LABELS } from "./format"

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  organization: "Organization",
  type: "Type",
  link: "Link",
  description: "Description",
  deadline: "Deadline",
  pay_min: "Minimum pay",
  pay_max: "Maximum pay",
  location: "Location",
  majors: "Majors",
  industries: "Industries",
  experience_required: "Experience needed",
  tags: "Tags",
}

/** Full screen on phones, a centered dialog from `sm` up. */
const RESPONSIVE_DIALOG =
  "h-[100dvh] max-w-none content-start overflow-y-auto rounded-none sm:h-auto sm:max-h-[90dvh] sm:max-w-xl sm:rounded-lg"

const TEXTAREA =
  "border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"

const NONE = "none"

function Optional() {
  return <span className="font-normal text-muted-foreground">(optional)</span>
}

/** "" → null; anything else → a number (NaN fails validation with a clear message). */
function toAmount(text: string): number | null {
  return text.trim() === "" ? null : Number(text)
}

export function OpportunityFormDialog({
  open,
  opportunity,
  majorOptions,
  canReview,
  onOpenChange,
}: {
  open: boolean
  /** Null when posting a new one. */
  opportunity: Opportunity | null
  majorOptions: readonly string[]
  canReview: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [title, setTitle] = useState(opportunity?.title ?? "")
  const [organization, setOrganization] = useState(opportunity?.organization ?? "")
  const [type, setType] = useState<OpportunityType | "">(opportunity?.type ?? "")
  const [link, setLink] = useState(opportunity?.link ?? "")
  const [deadline, setDeadline] = useState(opportunity?.deadline ?? "")
  const [rolling, setRolling] = useState(opportunity?.deadline_rolling ?? false)
  const [payUnit, setPayUnit] = useState<PayUnit | null>(opportunity?.pay_unit ?? null)
  const [payMin, setPayMin] = useState(opportunity?.pay_min?.toString() ?? "")
  const [payMax, setPayMax] = useState(opportunity?.pay_max?.toString() ?? "")
  const [location, setLocation] = useState(opportunity?.location ?? "")
  const [workMode, setWorkMode] = useState<WorkMode | null>(opportunity?.work_mode ?? null)
  const [majors, setMajors] = useState<readonly string[]>(opportunity?.majors ?? [])
  const [allMajors, setAllMajors] = useState((opportunity?.majors.length ?? 0) === 0)
  const [classYears, setClassYears] = useState<readonly ClassYear[]>(opportunity?.class_years ?? [])
  const [tags, setTags] = useState(opportunity?.tags.join(", ") ?? "")
  const [description, setDescription] = useState(opportunity?.description ?? "")
  // Until the poster touches the industry chips, they follow the text typed so far.
  const [pickedIndustries, setPickedIndustries] = useState<readonly IndustryId[] | null>(
    opportunity ? opportunity.industries : null,
  )
  const [experience, setExperience] = useState<ExperienceLevel | null>(opportunity?.experience_required ?? null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // Keep a major on an older post even though the picker now lists fields.
  const majorChoices = [...new Set([...majorOptions, ...majors])].sort()
  const industries = pickedIndustries ?? suggestIndustries(`${title} ${organization} ${description}`)
  const toggleIndustry = (id: IndustryId) =>
    setPickedIndustries(industries.includes(id) ? industries.filter((i) => i !== id) : [...industries, id])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!allMajors && majors.length === 0) {
      setError("Pick at least one field, or mark it open to all majors.")
      return
    }
    const unpaid = payUnit === "unpaid"
    const input = {
      title,
      organization,
      type,
      link,
      description: description || null,
      deadline: deadline || null,
      deadline_rolling: rolling,
      pay_min: unpaid ? null : toAmount(payMin),
      pay_max: unpaid ? null : toAmount(payMax),
      pay_unit: payUnit,
      location: location || null,
      work_mode: workMode,
      majors: allMajors ? [] : majors,
      industries: [...industries],
      experience_required: experience,
      class_years: classYears,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    }
    const parsed = validate(opportunityInput, input)
    if (!parsed.ok) {
      setError(`${FIELD_LABELS[parsed.field] ?? parsed.field} ${parsed.message}`)
      return
    }
    setError(null)
    startTransition(async () => {
      const result = opportunity
        ? await updateOpportunityAction(opportunity.id, input)
        : await createOpportunityAction(input)
      if ("error" in result) {
        setError(result.error)
        return
      }
      toast.success(
        canReview
          ? opportunity
            ? "Opportunity updated"
            : "Opportunity posted"
          : "Thanks! A team leader will review it before it goes live.",
      )
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={RESPONSIVE_DIALOG}>
        <DialogHeader className="text-left">
          <DialogTitle>{opportunity ? "Edit opportunity" : "Post an opportunity"}</DialogTitle>
          <DialogDescription>
            {canReview
              ? "It goes on the board right away."
              : "A team leader reviews it before it shows on the board."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="opportunity-link">Link to apply or learn more</Label>
            <Input
              id="opportunity-link"
              type="url"
              inputMode="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://…"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opportunity-title">Title</Label>
            <Input
              id="opportunity-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summer Research Intern"
              maxLength={200}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="opportunity-organization">Organization</Label>
              <Input
                id="opportunity-organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="NIH"
                maxLength={200}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="opportunity-type">Type</Label>
              <Select value={type} onValueChange={(value) => setType(value as OpportunityType)}>
                <SelectTrigger id="opportunity-type" className="w-full">
                  <SelectValue placeholder="Choose a type" />
                </SelectTrigger>
                <SelectContent>
                  {OPPORTUNITY_TYPES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {TYPE_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">
              Industries <Optional />
            </legend>
            <p className="text-xs text-muted-foreground">
              Picked from what you typed. Tap to change. Leave empty if it fits any industry.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES.map((industry) => {
                const selected = industries.includes(industry.id)
                return (
                  <Button
                    key={industry.id}
                    type="button"
                    size="sm"
                    variant={selected ? "default" : "outline"}
                    className="h-7 cursor-pointer rounded-full px-2.5 text-xs"
                    aria-pressed={selected}
                    onClick={() => toggleIndustry(industry.id)}
                  >
                    {industry.label}
                  </Button>
                )
              })}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="opportunity-experience">
              Experience needed <Optional />
            </Label>
            <Select
              value={experience ?? NONE}
              onValueChange={(value) => setExperience(value === NONE ? null : (value as ExperienceLevel))}
            >
              <SelectTrigger id="opportunity-experience" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Not listed</SelectItem>
                {EXPERIENCE_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {EXPERIENCE_LABELS[level]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Collapsible defaultOpen={opportunity !== null} className="space-y-4">
            <CollapsibleTrigger className="group flex w-full cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-sm font-medium">
              <span>
                More details <Optional />
              </span>
              <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="opportunity-deadline">
                    Deadline <Optional />
                  </Label>
                  <Input
                    id="opportunity-deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
                <label htmlFor="opportunity-rolling" className="flex cursor-pointer items-center gap-2 self-end pb-2">
                  <Checkbox
                    id="opportunity-rolling"
                    checked={rolling}
                    onCheckedChange={(checked) => setRolling(checked === true)}
                  />
                  <span className="text-sm">Rolling applications</span>
                </label>
              </div>

              <fieldset className="space-y-1.5">
                <legend className="mb-1.5 text-sm font-medium">
                  Pay <Optional />
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <Select
                    value={payUnit ?? NONE}
                    onValueChange={(value) => setPayUnit(value === NONE ? null : (value as PayUnit))}
                  >
                    <SelectTrigger aria-label="Pay type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Not listed</SelectItem>
                      {PAY_UNITS.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit === "unpaid" ? "Unpaid" : `Paid ${PAY_UNIT_LABELS[unit]}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {payUnit !== "unpaid" ? (
                    <>
                      <Input
                        aria-label="Minimum pay in dollars"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={payMin}
                        onChange={(e) => setPayMin(e.target.value)}
                        placeholder="Min $"
                      />
                      <Input
                        aria-label="Maximum pay in dollars"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={payMax}
                        onChange={(e) => setPayMax(e.target.value)}
                        placeholder="Max $"
                      />
                    </>
                  ) : null}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="opportunity-location">
                    Location <Optional />
                  </Label>
                  <Input
                    id="opportunity-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Washington, DC"
                    maxLength={200}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="opportunity-work-mode">
                    Format <Optional />
                  </Label>
                  <Select
                    value={workMode ?? NONE}
                    onValueChange={(value) => setWorkMode(value === NONE ? null : (value as WorkMode))}
                  >
                    <SelectTrigger id="opportunity-work-mode" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Not listed</SelectItem>
                      {WORK_MODES.map((mode) => (
                        <SelectItem key={mode} value={mode}>
                          {WORK_MODE_LABELS[mode]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="mb-1.5 text-sm font-medium">Fields</legend>
                <label htmlFor="opportunity-all-majors" className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    id="opportunity-all-majors"
                    checked={allMajors}
                    onCheckedChange={(checked) => setAllMajors(checked === true)}
                  />
                  <span className="text-sm">Open to all majors</span>
                </label>
                {!allMajors ? (
                  majorChoices.length > 0 ? (
                    <div className="grid max-h-48 grid-cols-1 gap-1 overflow-y-auto rounded-md border p-1 sm:grid-cols-2">
                      {majorChoices.map((major) => {
                        const id = `opportunity-major-${major}`
                        return (
                          <label
                            key={major}
                            htmlFor={id}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
                          >
                            <Checkbox
                              id={id}
                              checked={majors.includes(major)}
                              onCheckedChange={(checked) =>
                                setMajors((current) =>
                                  checked === true ? [...current, major] : current.filter((m) => m !== major),
                                )
                              }
                            />
                            <span className="text-sm">{major}</span>
                          </label>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No majors are on the roster yet.</p>
                  )
                ) : null}
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="mb-1.5 text-sm font-medium">
                  Class years <Optional />
                </legend>
                <div className="flex flex-wrap gap-2">
                  {CLASS_YEARS.map((year) => {
                    const selected = classYears.includes(year)
                    return (
                      <Button
                        key={year}
                        type="button"
                        size="sm"
                        variant={selected ? "default" : "outline"}
                        className="cursor-pointer"
                        aria-pressed={selected}
                        onClick={() =>
                          setClassYears((current) => (selected ? current.filter((y) => y !== year) : [...current, year]))
                        }
                      >
                        {CLASS_YEAR_LABELS[year]}
                      </Button>
                    )
                  })}
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor="opportunity-tags">
                  Tags <Optional />
                </Label>
                <Input
                  id="opportunity-tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="public health, data, first-gen"
                />
                <p className="text-xs text-muted-foreground">Separate with commas.</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="opportunity-description">
                  Description <Optional />
                </Label>
                <textarea
                  id="opportunity-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  maxLength={4000}
                  className={TEXTAREA}
                  placeholder="Who it's for, what it involves, tips for applying."
                />
              </div>

            </CollapsibleContent>
          </Collapsible>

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
              {pending ? "Saving…" : opportunity ? "Save" : canReview ? "Post" : "Submit for review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
