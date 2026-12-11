/**
 * Every write a service makes through getSupabaseClient() runs as the signed-in
 * user, so Postgres row-level security applies. A write the migrations do not
 * grant and allow by policy does nothing in production: PostgREST deletes or
 * updates zero rows and reports success. Mocked-client unit tests cannot see
 * that, so this test reads the services and the migrations and fails until
 * the migration exists.
 *
 * Written after 4 of 9 agent runs of "undo I got in" deleted from
 * opportunity_outcomes with no DELETE policy or grant (several assumed the
 * backend used the service-role client).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Command = "SELECT" | "INSERT" | "UPDATE" | "DELETE";

const SRC = new URL("../", import.meta.url).pathname;
const MIGRATIONS = new URL("../../../supabase/migrations/", import.meta.url).pathname;

const unquote = (name: string) => name.replace(/"/g, "").replace(/^public\./, "");

/** Table -> commands the migrations allow the authenticated role (grant and, under RLS, a policy). */
export function allowedWrites(sql: string): Map<string, Set<Command>> {
  const granted = new Map<string, Set<string>>();
  for (const [, privileges, table, roles] of sql.matchAll(
    /grant\s+([\w\s,]+?)\s+on\s+(?:table\s+)?((?:"?public"?\.)?"?\w+"?)\s+to\s+([^;]+);/gi,
  )) {
    if (!/\bauthenticated\b/i.test(roles!)) continue;
    const set = granted.get(unquote(table!)) ?? new Set<string>();
    for (const privilege of privileges!.toUpperCase().split(/\s*,\s*/)) set.add(privilege.trim());
    granted.set(unquote(table!), set);
  }
  const rls = new Set(
    [...sql.matchAll(/alter\s+table\s+(?:only\s+)?((?:"?public"?\.)?"?\w+"?)\s+enable\s+row\s+level\s+security/gi)].map(([, t]) => unquote(t!)),
  );
  const policies = new Map<string, Set<string>>();
  for (const [, table, body] of sql.matchAll(/create\s+policy\s+(?:"[^"]+"|\w+)\s+on\s+((?:"?public"?\.)?"?\w+"?)([\s\S]*?);/gi)) {
    const command = /\bfor\s+(select|insert|update|delete|all)\b/i.exec(body!)?.[1]?.toUpperCase() ?? "ALL";
    const set = policies.get(unquote(table!)) ?? new Set<string>();
    set.add(command);
    policies.set(unquote(table!), set);
  }
  const allowed = new Map<string, Set<Command>>();
  for (const [table, privileges] of granted) {
    const commands = new Set<Command>();
    for (const command of ["SELECT", "INSERT", "UPDATE", "DELETE"] as const) {
      const isGranted = privileges.has("ALL") || privileges.has("ALL PRIVILEGES") || privileges.has(command);
      const hasPolicy = !rls.has(table) || policies.get(table)?.has(command) || policies.get(table)?.has("ALL");
      if (isGranted && hasPolicy) commands.add(command);
    }
    allowed.set(table, commands);
  }
  return allowed;
}

/** Writes made through the user-scoped client in one source file: "table DELETE" etc. */
export function userClientWrites(source: string): string[] {
  const userVars = new Set(
    [...source.matchAll(/(?:const|let)\s+(\w+)\s*=\s*getSupabaseClient\(\)/g)].map(([, name]) => name!),
  );
  const writes: string[] = [];
  for (const match of source.matchAll(/(getSupabaseClient\(\)|\b\w+)\s*\.from\(\s*"(\w+)"\s*\)/g)) {
    const [, receiver, table] = match;
    if (receiver !== "getSupabaseClient()" && !userVars.has(receiver!)) continue;
    const rest = source.slice(match.index! + match[0].length);
    const chain = rest.slice(0, rest.search(/\.from\(|;\s*$|\n\s*\n/m) >>> 0 || rest.length);
    if (/^\s*\.delete\(/.test(chain)) writes.push(`${table} DELETE`);
    if (/^\s*\.update\(/.test(chain)) writes.push(`${table} UPDATE`);
    if (/^\s*\.insert\(/.test(chain)) writes.push(`${table} INSERT`);
    // ON CONFLICT DO NOTHING (ignoreDuplicates) needs only INSERT.
    if (/^\s*\.upsert\(/.test(chain)) writes.push(`${table} INSERT`, ...(/ignoreDuplicates:\s*true/.test(chain) ? [] : [`${table} UPDATE`]));
  }
  return writes;
}

/** Writes in `sources` that `sql` does not allow, as "file: table COMMAND". */
export function blockedWrites(sources: Record<string, string>, sql: string): string[] {
  const allowed = allowedWrites(sql);
  return Object.entries(sources).flatMap(([file, source]) =>
    userClientWrites(source)
      .filter((write) => {
        const [table, command] = write.split(" ") as [string, Command];
        return !allowed.get(table)?.has(command);
      })
      .map((write) => `${file}: ${write}`),
  );
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "tests" ? [] : sourceFiles(path);
    return path.endsWith(".ts") && !path.endsWith(".test.ts") ? [path] : [];
  });
}

const migrations = () =>
  readdirSync(MIGRATIONS)
    .sort()
    .map((file) => readFileSync(join(MIGRATIONS, file), "utf8"))
    .join("\n");

describe("writes through the signed-in user's client", () => {
  it("are each granted to authenticated and allowed by a row-level security policy", () => {
    const sources = Object.fromEntries(sourceFiles(SRC).map((file) => [file.slice(SRC.length), readFileSync(file, "utf8")]));
    expect(Object.keys(sources).length).toBeGreaterThan(20);
    expect(
      blockedWrites(sources, migrations()),
      "Add a migration that grants the command to authenticated and creates a policy FOR it on the table.",
    ).toEqual([]);
  });

  it("catches the undo that deleted from opportunity_outcomes with no DELETE policy (agent run B2)", () => {
    const service = `
      const { data, error } = yield* Effect.promise(async () =>
        getSupabaseClient()
          .from("opportunity_outcomes")
          .delete()
          .eq("opportunity_id", id)
          .eq("profile_id", userId)
          .eq("source", "board")
          .select("id"),
      );`;
    const outcomesTable = readFileSync(join(MIGRATIONS, "20261207120000_opportunity_relevance.sql"), "utf8");
    expect(blockedWrites({ "services/opportunity.service.ts": service }, outcomesTable)).toEqual([
      "services/opportunity.service.ts: opportunity_outcomes DELETE",
    ]);
    const fix = `
      GRANT DELETE ON "public"."opportunity_outcomes" TO "authenticated";
      CREATE POLICY "opportunity_outcomes_delete_own_board" ON "public"."opportunity_outcomes"
        FOR DELETE TO "authenticated" USING ("profile_id" = (SELECT auth.uid()) AND "source" = 'board');`;
    expect(blockedWrites({ "services/opportunity.service.ts": service }, outcomesTable + fix)).toEqual([]);
  });
});
