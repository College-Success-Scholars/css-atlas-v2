"use client"

/**
 * @file tutors-section.tsx
 * @module frontend/components/tutoring
 *
 * Tutors: the list, an add dialog (name, email, courses) and an edit dialog
 * (courses, active). Each row can copy the sign-up link for that tutor and
 * shows whether they have signed up yet.
 */
import { useState, useTransition } from "react"
import { Link2, Pencil, Plus } from "lucide-react"
import { toast } from "sonner"
import { validate } from "@css-atlas/shared/contract"
import { tutorInput, type Tutor } from "@css-atlas/shared/contracts/tutoring"
import { Badge } from "@/components/ui/badge"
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
import { createTutorAction, updateTutorAction } from "@/lib/server/actions"
import { CourseInput } from "./fields"

/** The sign-up page with the tutor's email prefilled. */
const signUpLink = (email: string) => `${window.location.origin}/auth/sign-up?email=${encodeURIComponent(email)}`

type Editing = { mode: "create" } | { mode: "edit"; tutor: Tutor } | null

export function TutorsSection({ tutors, canManage }: { tutors: readonly Tutor[]; canManage: boolean }) {
  const copyLink = async (tutor: Tutor) => {
    try {
      await navigator.clipboard.writeText(signUpLink(tutor.email))
      toast.success(`Sign-up link for ${tutor.first_name} copied`)
    } catch {
      toast.error("Couldn't copy the link")
    }
  }
  const [editing, setEditing] = useState<Editing>(null)
  // A fresh form state each time the dialog opens.
  const [formKey, setFormKey] = useState(0)
  const open = (next: NonNullable<Editing>) => {
    setFormKey((k) => k + 1)
    setEditing(next)
  }

  return (
    <section aria-labelledby="tutoring-tutors" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="tutoring-tutors" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Tutors
        </h2>
        {canManage ? (
          <Button type="button" size="sm" className="cursor-pointer" onClick={() => open({ mode: "create" })}>
            <Plus className="size-4" />
            Add tutor
          </Button>
        ) : null}
      </div>

      {tutors.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No tutors yet.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {tutors.map((t) => (
            <li key={t.id} className="flex items-start justify-between gap-2 px-4 py-3">
              <div className="min-w-0 space-y-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {t.first_name} {t.last_name}
                  {t.active ? null : <Badge variant="outline">Inactive</Badge>}
                  <Badge variant={t.signed_up ? "secondary" : "outline"}>
                    {t.signed_up ? "Signed up" : "Not signed up yet"}
                  </Badge>
                </p>
                <p className="break-all text-sm text-muted-foreground">{t.email}</p>
                <p className="text-sm">{t.courses.length > 0 ? t.courses.join(", ") : "No courses yet"}</p>
              </div>
              {canManage ? (
                <div className="flex shrink-0 items-center gap-1">
                  <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={() => copyLink(t)}>
                    <Link2 className="size-4" />
                    Copy sign-up link{" "}
                    <span className="sr-only">
                      for {t.first_name} {t.last_name}
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 cursor-pointer"
                    onClick={() => open({ mode: "edit", tutor: t })}
                  >
                    <Pencil className="size-4" />
                    <span className="sr-only">
                      Edit {t.first_name} {t.last_name}
                    </span>
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {canManage ? (
        <TutorDialog
          key={formKey}
          open={editing !== null}
          tutor={editing?.mode === "edit" ? editing.tutor : null}
          onOpenChange={(isOpen) => !isOpen && setEditing(null)}
        />
      ) : null}
    </section>
  )
}

function TutorDialog({
  open,
  tutor,
  onOpenChange,
}: {
  open: boolean
  /** Null when adding. */
  tutor: Tutor | null
  onOpenChange: (open: boolean) => void
}) {
  const [firstName, setFirstName] = useState(tutor?.first_name ?? "")
  const [lastName, setLastName] = useState(tutor?.last_name ?? "")
  const [email, setEmail] = useState(tutor?.email ?? "")
  const [courses, setCourses] = useState<string[]>([...(tutor?.courses ?? [])])
  const [active, setActive] = useState(tutor?.active ?? true)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!tutor) {
      const input = { first_name: firstName, last_name: lastName, email, courses }
      const parsed = validate(tutorInput, input)
      if (!parsed.ok) {
        setError(`${parsed.field} ${parsed.message}`.trim())
        return
      }
    }
    setError(null)
    startTransition(async () => {
      const result = tutor
        ? await updateTutorAction(tutor.id, { courses, active })
        : await createTutorAction({ first_name: firstName, last_name: lastName, email, courses })
      if ("error" in result) {
        setError(result.error)
        return
      }
      toast.success(tutor ? "Tutor updated" : "Tutor added")
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[100dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="text-left">
          <DialogTitle>{tutor ? `Edit ${tutor.first_name} ${tutor.last_name}` : "Add tutor"}</DialogTitle>
          <DialogDescription>
            {tutor
              ? "Courses decide which scholars this tutor matches."
              : "Use their UMD email. Then copy their sign-up link from the list and send it to them."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          {tutor ? null : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="tutor-first">First name</Label>
                  <Input id="tutor-first" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tutor-last">Last name</Label>
                  <Input id="tutor-last" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tutor-email">Email</Label>
                <Input
                  id="tutor-email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@umd.edu"
                />
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="tutor-courses">Courses</Label>
            <CourseInput id="tutor-courses" value={courses} onChange={setCourses} />
          </div>

          {tutor ? (
            <label htmlFor="tutor-active" className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox id="tutor-active" checked={active} onCheckedChange={(checked) => setActive(checked === true)} />
              Active (can be matched and given sessions)
            </label>
          ) : null}

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} className="cursor-pointer">
              {pending ? "Saving…" : tutor ? "Save" : "Add tutor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
