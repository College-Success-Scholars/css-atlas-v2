import Link from "next/link";
import { getPerformanceReport, SLO, type PerformanceReport } from "@css-atlas/shared/contracts/metrics";
import { callEndpoint } from "@/lib/server/api-client";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const metadata = {
  title: "Performance | Dev Tools",
  description: "Slow database queries and usage against their targets",
};

export const dynamic = "force-dynamic";

const pct = (v: number | null, digits = 1) => (v == null ? "–" : `${(v * 100).toFixed(digits)}%`);
const ms = (v: number | null) => (v == null ? "–" : `${Math.round(v).toLocaleString()} ms`);

/** "met" when value is on the right side of target; no badge without data. */
function SloBadge({ value, target, atMost }: { value: number | null; target: number; atMost: boolean }) {
  if (value == null) return <Badge variant="outline">no data</Badge>;
  const met = atMost ? value <= target : value >= target;
  return <Badge variant={met ? "success" : "warning"}>{met ? "met" : "missed"}</Badge>;
}

function SectionError({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p className="text-sm text-muted-foreground">
      Could not load this section: {error}. If it mentions a missing function or table, the
      performance_metrics migration has not been applied to this database yet.
    </p>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function SlowQueriesSection({ section }: { section: PerformanceReport["slowQueries"] }) {
  return (
    <Section
      title="Slowest database statements"
      description="Top statements by total execution time, from pg_stat_statements (since its last reset). Parameter values are never stored."
    >
      <SectionError error={section.error} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Statement</TableHead>
            <TableHead className="text-right">Calls</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Mean</TableHead>
            <TableHead className="text-right">Max</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {section.data.map((q, i) => (
            <TableRow key={i}>
              <TableCell className="max-w-xl truncate font-mono text-xs" title={q.query}>
                {q.query}
              </TableCell>
              <TableCell className="text-right">{q.calls.toLocaleString()}</TableCell>
              <TableCell className="text-right">{ms(q.totalMs)}</TableCell>
              <TableCell className="text-right">{ms(q.meanMs)}</TableCell>
              <TableCell className="text-right">{ms(q.maxMs)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Section>
  );
}

function UsageSection({ usage, mcf }: { usage: PerformanceReport["usage"]; mcf: PerformanceReport["mcf"] }) {
  const u = usage.data;
  return (
    <Section
      title="Usage and task success (HEART)"
      description="Ratios per active user, not raw totals, so they stay comparable as the roster changes. Active means at least one signed-in API call that day."
    >
      <SectionError error={usage.error} />
      {u && (
        <div className="flex flex-wrap gap-6 text-sm">
          <span>
            Adoption {pct(u.adoption)} ({u.wau} weekly active of {u.roster} enrolled)
          </span>
          <span>
            Engagement {pct(u.stickiness)} (DAU {u.dau} / MAU {u.mau})
          </span>
          <span>Retention {pct(u.weeklyRetention)} of last week&apos;s users came back</span>
        </div>
      )}
      <SectionError error={mcf.error} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Campus week</TableHead>
            <TableHead className="text-right">Check-in forms (MCF)</TableHead>
            <TableHead className="text-right">Completion</TableHead>
            <TableHead className="text-right">SLO ≥ {pct(SLO.mcfCompletion, 0)}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mcf.data.map((w) => (
            <TableRow key={w.weekNum}>
              <TableCell>Week {w.weekNum}</TableCell>
              <TableCell className="text-right">
                {w.completed} of {w.required}
              </TableCell>
              <TableCell className="text-right">{pct(w.rate, 0)}</TableCell>
              <TableCell className="text-right">
                <SloBadge value={w.rate} target={SLO.mcfCompletion} atMost={false} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Section>
  );
}

export default async function DevPerformancePage() {
  const report = await callEndpoint(getPerformanceReport);
  return (
    <div className="container mx-auto max-w-6xl space-y-10 py-12">
      <div>
        <Link href="/dev" className="text-muted-foreground hover:text-foreground text-sm font-medium">
          ← Dev Tools
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Performance</h1>
        <p className="text-muted-foreground mt-1">
          Database and usage numbers. Page loads, page switches, API latency and errors are in Sentry. Formulas and
          targets are in docs-legacy/dev/performance-measurement.md.
        </p>
      </div>
      <SlowQueriesSection section={report.slowQueries} />
      <UsageSection usage={report.usage} mcf={report.mcf} />
    </div>
  );
}
