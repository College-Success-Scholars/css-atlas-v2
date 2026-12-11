/**
 * @file page-header.tsx
 * @module frontend/components/layout
 *
 * The one page frame for dashboard pages: `PageContainer` sets the content
 * width and vertical rhythm, `PageHeader` sets the title, its subtitle, where
 * page actions go (right of the title) and where filters go (a toolbar row
 * under the title). Section headings inside a page use `text-lg font-semibold`.
 */
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl space-y-6 pb-10", className)}>{children}</div>
}

type PageHeaderProps = {
  title: ReactNode
  /** One muted line of context under the title (date and week, a UID). */
  description?: ReactNode
  /** Page-level actions, kept on the title row (Export PDF, Switch mentee). */
  actions?: ReactNode
  /** Filters that change what the page shows (a week selector), on their own row. */
  toolbar?: ReactNode
}

export function PageHeader({ title, description, actions, toolbar }: PageHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 space-y-1">
          <h1 className="break-words text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {toolbar ? <div className="flex flex-wrap items-center gap-2">{toolbar}</div> : null}
    </header>
  )
}
