"use client"

/**
 * @file preferences-flow.tsx
 * @module frontend/components/opportunities
 *
 * Three optional questions that sharpen the board's order: industries,
 * skills to build, experience so far. Majors come from the roster, so they
 * are never asked. Laid out by the five behavior principles:
 * - short and simple: one question per screen, tap-only, every step skippable
 * - easy to understand: a one-line reason, and "Not sure yet" is an answer
 * - progress visible: "Step 2 of 3", and "2 of 3 answered" on the prompt card
 * - progress meaningful: each answer shows how many posts it matches
 * - completion visible: a "Your list is ready" screen, then the re-ranked list
 */
import { useState, useTransition } from "react"
import { Check } from "lucide-react"
import { toast } from "sonner"
import {
  EXPERIENCE_LEVELS,
  type ExperienceLevel,
  type Opportunity,
  type OpportunityPreferences,
} from "@css-atlas/shared/contracts/opportunities"
import { INDUSTRIES, type IndustryId } from "@css-atlas/shared/industries"
import { SKILLS, skillsInText, type SkillId } from "@css-atlas/shared/opportunity-skills"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { saveOpportunityPreferencesAction } from "@/lib/server/actions"
import { cn } from "@/lib/utils"
import { MY_EXPERIENCE_LABELS } from "./format"

const MAX_SKILLS = 3
const STEPS = 3
const EXPERIENCE_RANK: Record<ExperienceLevel, number> = { none: 0, coursework_projects: 1, prior_internship_research: 2 }

/** How many of the three questions have an answer. */
export function answeredCount(p: OpportunityPreferences): number {
  return [p.industries.length > 0 || p.exploring, p.skills.length > 0, p.experience !== null].filter(Boolean).length
}

function Chip({ selected, disabled, onClick, children }: { selected: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors",
        selected ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {selected ? <Check className="size-3.5" /> : null}
      {children}
    </button>
  )
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function PreferencesFlow({
  open,
  preferences,
  opportunities,
  onOpenChange,
}: {
  open: boolean
  preferences: OpportunityPreferences
  /** Live posts, for the match counts. */
  opportunities: readonly Opportunity[]
  onOpenChange: (open: boolean) => void
}) {
  const [step, setStep] = useState(0)
  const [industries, setIndustries] = useState<readonly IndustryId[]>(preferences.industries)
  const [exploring, setExploring] = useState(preferences.exploring)
  const [skills, setSkills] = useState<readonly SkillId[]>(preferences.skills)
  const [experience, setExperience] = useState<ExperienceLevel | null>(preferences.experience)
  const [saving, startTransition] = useTransition()

  const answers = (completed: boolean): OpportunityPreferences => ({
    industries,
    exploring,
    skills,
    experience,
    completed,
  })

  const save = (completed: boolean, then: () => void) =>
    startTransition(async () => {
      const result = await saveOpportunityPreferencesAction(answers(completed))
      if ("error" in result) {
        toast.error(`Couldn't save your answers: ${result.error}`)
        return
      }
      then()
    })

  /** Leaving partway keeps what was answered, so the prompt can say "2 of 3 answered". */
  const close = (next: boolean) => {
    if (next) return onOpenChange(true)
    if (step < STEPS) save(preferences.completed, () => onOpenChange(false))
    else onOpenChange(false)
  }

  const industryMatches = opportunities.filter((o) => o.industries.some((i) => industries.includes(i))).length
  const skillMatches = opportunities.filter((o) =>
    skillsInText([o.title, o.description ?? "", ...o.tags].join(" ")).some((s) => skills.includes(s)),
  ).length
  const experienceMatches =
    experience === null
      ? 0
      : opportunities.filter(
          (o) => o.experience_required !== null && EXPERIENCE_RANK[o.experience_required] <= EXPERIENCE_RANK[experience],
        ).length

  const toggleIndustry = (id: IndustryId) => {
    setExploring(false)
    setIndustries((current) => (current.includes(id) ? current.filter((i) => i !== id) : [...current, id]))
  }
  const toggleSkill = (id: SkillId) =>
    setSkills((current) => (current.includes(id) ? current.filter((s) => s !== id) : [...current, id]))

  const effect =
    step === 0
      ? exploring
        ? "You'll see more picks outside your majors, to help you explore."
        : industries.length > 0
          ? `${plural(industryMatches, "opportunity matches", "opportunities match")} what you picked.`
          : null
      : step === 1
        ? skills.length > 0
          ? `${plural(skillMatches, "opportunity builds", "opportunities build")} these skills.`
          : null
        : experience !== null
          ? `${plural(experienceMatches, "opportunity asks", "opportunities ask")} for no more than you have.`
          : null

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="h-[100dvh] max-w-none content-start overflow-y-auto rounded-none sm:h-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-lg">
        {step < STEPS ? (
          <>
            <DialogHeader className="text-left">
              <p className="text-xs font-medium text-muted-foreground">
                Step {step + 1} of {STEPS}
              </p>
              <DialogTitle>
                {step === 0
                  ? "What kind of work might you want to do?"
                  : step === 1
                    ? "Which skills do you want to build?"
                    : "How much experience do you have so far?"}
              </DialogTitle>
              <DialogDescription>
                {step === 0
                  ? "Pick any that interest you. Your majors already count, so this is about where you might go."
                  : step === 1
                    ? `Pick up to ${MAX_SKILLS}.`
                    : "So posts you can apply to now come first."}{" "}
                We use this only to put the most relevant opportunities first.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap gap-2">
              {step === 0 ? (
                <>
                  {INDUSTRIES.map((industry) => (
                    <Chip key={industry.id} selected={industries.includes(industry.id)} onClick={() => toggleIndustry(industry.id)}>
                      {industry.label}
                    </Chip>
                  ))}
                  <Chip
                    selected={exploring}
                    onClick={() => {
                      setExploring((v) => !v)
                      setIndustries([])
                    }}
                  >
                    Not sure yet
                  </Chip>
                </>
              ) : step === 1 ? (
                SKILLS.map((skill) => {
                  const selected = skills.includes(skill.id)
                  return (
                    <Chip
                      key={skill.id}
                      selected={selected}
                      disabled={!selected && skills.length >= MAX_SKILLS}
                      onClick={() => toggleSkill(skill.id)}
                    >
                      {skill.label}
                    </Chip>
                  )
                })
              ) : (
                EXPERIENCE_LEVELS.map((level) => (
                  <Chip key={level} selected={experience === level} onClick={() => setExperience(experience === level ? null : level)}>
                    {MY_EXPERIENCE_LABELS[level]}
                  </Chip>
                ))
              )}
            </div>

            <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
              {effect}
            </p>

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                className="cursor-pointer"
                disabled={step === 0}
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="cursor-pointer" onClick={() => setStep((s) => s + 1)}>
                  Skip
                </Button>
                <Button
                  type="button"
                  className="cursor-pointer"
                  disabled={saving}
                  onClick={() => (step === STEPS - 1 ? save(true, () => setStep(STEPS)) : setStep((s) => s + 1))}
                >
                  {step === STEPS - 1 ? "Finish" : "Next"}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4 py-6 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-6" />
            </div>
            <DialogHeader className="text-center sm:text-center">
              <DialogTitle>Your list is ready</DialogTitle>
              <DialogDescription>
                The most relevant opportunities are now first, and each one says why. You can change your answers
                any time from &ldquo;Edit preferences&rdquo;.
              </DialogDescription>
            </DialogHeader>
            <Button type="button" className="cursor-pointer" onClick={() => onOpenChange(false)}>
              See my list
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
