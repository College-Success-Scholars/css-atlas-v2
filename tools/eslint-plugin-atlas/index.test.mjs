/**
 * Proves the guardrails catch the patterns they were written for, using the
 * real code that caused each problem. Run with `npm run test:scripts`.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import atlas from "./index.mjs";

// The plugin's dependencies belong to the apps that lint with it.
const backend = createRequire(new URL("../../backend/package.json", import.meta.url));
const { Linter } = backend("eslint");
const tseslint = backend("typescript-eslint");

function lint(code, rule) {
  const linter = new Linter({ configType: "flat" });
  return linter.verify(code, [
    {
      files: ["**/*.ts"],
      languageOptions: { parser: tseslint.parser },
      plugins: { atlas },
      rules: { [`atlas/${rule}`]: "error" },
    },
  ], "fixture.ts");
}

// shared/eastern-time.ts at ae7b7e4, before PR #160: a formatter built on every
// call made the weekly memo take 3.5 s locally and 18 s in production.
const EASTERN_TIME_BEFORE_PR_160 = `
const EASTERN_TIMEZONE = "America/New_York";
type EasternTimeZone = typeof EASTERN_TIMEZONE;
export function parseEasternDate(
  input: string,
  timeZone: EasternTimeZone = EASTERN_TIMEZONE
): Date {
  const [year, month, day] = input.split("-").map(Number);
  if (!year || !month || !day) throw new Error(\`Invalid date string: \${input}\`);
  const utcNoon = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    hour12: false,
    minute: "numeric",
    second: "numeric",
  });
  const parts = formatter.formatToParts(utcNoon);
  const hour = parseInt(parts.find((part) => part.type === "hour")?.value ?? "0", 10);
  const minute = parseInt(parts.find((part) => part.type === "minute")?.value ?? "0", 10);
  const second = parseInt(parts.find((part) => part.type === "second")?.value ?? "0", 10);
  const easternMsSinceMidnight = (hour * 3600 + minute * 60 + second) * 1000;
  const date = new Date(utcNoon.getTime() - easternMsSinceMidnight);
  if (Number.isNaN(date.getTime())) throw new Error(\`Invalid date string: \${input}\`);
  return date;
}
`;

// The same function after PR #160: formatters are built once and reused.
const EASTERN_TIME_AFTER_PR_160 = `
const formatterCache = new Map<string, Intl.DateTimeFormat>();
function formatter(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = \`\${timeZone}|\${JSON.stringify(options)}\`;
  let cached = formatterCache.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat("en-US", { timeZone, ...options });
    formatterCache.set(key, cached);
  }
  return cached;
}
`;

test("no-per-call-intl flags the formatter that slowed the weekly memo", () => {
  const messages = lint(EASTERN_TIME_BEFORE_PR_160, "no-per-call-intl");
  assert.equal(messages.length, 1);
  assert.match(messages[0].message, /module-level constant/);
});

test("no-per-call-intl flags toLocale*String with options, which builds a formatter too", () => {
  const code = `export const label = (d: Date) => d.toLocaleDateString("en-US", { timeZone: "America/New_York" });`;
  assert.equal(lint(code, "no-per-call-intl").length, 1);
});

test("no-per-call-intl allows hoisted formatters and locale-only toLocale*String", () => {
  const hoisted = `
const day = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York" });
export const label = (d: Date) => day.format(d) + d.toLocaleDateString("en-US");
`;
  assert.deepEqual(lint(hoisted, "no-per-call-intl"), []);
  // The cache in PR #160 still builds inside a function, once per shape. That is
  // the one sanctioned place; it lives in shared/, which the apps' lint does not cover.
  assert.equal(lint(EASTERN_TIME_AFTER_PR_160, "no-per-call-intl").length, 1);
});

// frontend/components/dashboard/widgets/directory-dashboard.tsx at 9852189:
// the one inline disable left in the apps, hiding a missing effect dependency.
const DIRECTORY_DASHBOARD_DISABLE = `
useEffect(() => {
  void run();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [state.view, state.sort]);
`;

test("no-disable-comment flags the inline disable in the directory dashboard", () => {
  const messages = lint(DIRECTORY_DASHBOARD_DISABLE, "no-disable-comment").filter((m) => m.ruleId === "atlas/no-disable-comment");
  assert.equal(messages.length, 1);
  assert.match(messages[0].message, /eslint-baseline\.json/);
});

test("no-disable-comment cannot be switched off by a file-wide disable", () => {
  const code = `/* eslint-disable */\nexport const answer = 42 as unknown as string;\n`;
  const linter = new Linter({ configType: "flat" });
  const messages = linter.verify(code, [
    {
      files: ["**/*.ts"],
      languageOptions: { parser: tseslint.parser },
      linterOptions: { noInlineConfig: true },
      plugins: { atlas },
      rules: { "atlas/no-disable-comment": "error", "atlas/no-double-cast": "error" },
    },
  ], "fixture.ts");
  const errors = messages.filter((message) => message.severity === 2).map((message) => message.ruleId);
  assert.deepEqual(errors.sort(), ["atlas/no-disable-comment", "atlas/no-double-cast"]);
});

test("no-disable-comment allows ordinary comments that mention eslint", () => {
  assert.deepEqual(lint("// run eslint before pushing\nexport const x = 1;\n", "no-disable-comment"), []);
});
