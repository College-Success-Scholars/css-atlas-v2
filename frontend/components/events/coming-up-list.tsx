/**
 * @file coming-up-list.tsx
 * @module frontend/components/events
 *
 * The "Coming up" list: what, when, where, and "RSVP by" when there is a form
 * to fill in. A row with a link opens it in a new tab. Used on the home pages
 * (first few items) and the Events page (all of them).
 */
import Link from "next/link"
import { CalendarDays, ExternalLink, MapPin } from "lucide-react"
import type { ComingUpItem } from "./coming-up"

type ComingUpListProps = {
  items: readonly ComingUpItem[]
  /** Shown when there is nothing to list. */
  emptyText: string
  /** Adds a "See all" link to the Events page. */
  showSeeAll?: boolean
}

function ItemBody({ item }: { item: ComingUpItem }) {
  return (
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium leading-snug">{item.title}</h3>
        {item.href ? <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
      </div>
      {item.when ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="size-4 shrink-0" aria-hidden />
          {item.when}
        </p>
      ) : null}
      {item.location ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{item.location}</span>
        </p>
      ) : null}
      {item.rsvpBy ? <p className="text-sm font-medium text-primary">RSVP by {item.rsvpBy}</p> : null}
    </div>
  )
}

export function ComingUpList({ items, emptyText, showSeeAll = false }: ComingUpListProps) {
  return (
    <section className="space-y-3" aria-labelledby="coming-up-heading">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="coming-up-heading" className="text-lg font-medium">
          Coming up
        </h2>
        {showSeeAll ? (
          <Link href="/dashboard/events" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            See all
          </Link>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {items.map((item) => (
            <li key={item.key}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex p-4 transition-colors hover:bg-accent active:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ItemBody item={item} />
                </a>
              ) : (
                <div className="flex p-4">
                  <ItemBody item={item} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
