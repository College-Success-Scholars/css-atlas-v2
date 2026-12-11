/**
 * eslint-plugin-atlas — categorical guardrails for CSS Atlas.
 *
 * Each rule bans one source of nuance outright and says what to do instead.
 * Where a rule applies (and which legacy files are grandfathered) is decided
 * by each app's eslint.config.mjs + eslint-baseline.json, not here.
 *
 * To add a rule: ban the pattern here with a message that names the
 * replacement, switch it on in the app's eslint.config.mjs, grandfather
 * today's violations with `node ../tools/lint-baseline.mjs --write`, and prove
 * it in index.test.mjs against the real code that caused the problem.
 */

/** Build a rule that reports every node matched by one of `selectors`. */
function ban(description, message, selectors) {
  return {
    meta: { type: "problem", docs: { description }, schema: [], messages: { banned: message } },
    create(context) {
      const report = (node) => context.report({ node, messageId: "banned" });
      return Object.fromEntries(selectors.map((selector) => [selector, report]));
    },
  };
}

const rules = {
  "no-clock-read": ban(
    "Ban reading the wall clock inside logic.",
    "Do not read the clock here. Accept the time as a parameter (e.g. `asOf: Date`) and let the caller at the edge supply it.",
    [
      "NewExpression[callee.name='Date'][arguments.length=0]",
      "CallExpression[callee.object.name='Date'][callee.property.name='now']",
    ],
  ),
  "no-process-env": ban(
    "Ban ad-hoc process.env reads.",
    "Do not read process.env here. Configuration is read once, in the app's env module, and passed in.",
    ["MemberExpression[object.name='process'][property.name='env']"],
  ),
  "no-try-catch": ban(
    "Ban try/catch where errors must propagate to one handler.",
    "Do not catch here. Let the error propagate to the shared error handler; throw a typed error if a specific status is needed.",
    ["TryStatement"],
  ),
  "no-double-cast": ban(
    "Ban `as unknown as T`.",
    "Do not cast through `unknown`. Fix the source type (e.g. regenerate database.types.ts) or parse the value.",
    ["TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']"],
  ),
  "no-enum": ban(
    "Ban TypeScript enums.",
    "Do not use `enum`. Use a string-literal union (optionally with an `as const` array).",
    ["TSEnumDeclaration"],
  ),
  "no-dynamic-import": ban(
    "Ban dynamic import().",
    "Do not use dynamic import(). Import at the top of the file.",
    ["ImportExpression"],
  ),
  "no-express-import": ban(
    "Ban Express in controllers.",
    "Controllers do not touch Express. Describe the endpoint in @css-atlas/shared/contracts/<domain>.ts and bind a handler with implement() from http/endpoint.ts (see controllers/attendance-week.controller.ts).",
    ["ImportDeclaration[source.value='express']"],
  ),
  "no-schema-library": ban(
    "Schemas come from the shared contract module.",
    "Do not import zod, or Schema from effect, here. Import Schema from @css-atlas/shared/contract and decode only with its validate() (shared has its own copy of effect).",
    [
      "ImportDeclaration[source.value='zod']",
      "ImportDeclaration[source.value=/^effect\\/Schema/]",
      "ImportDeclaration[source.value='effect'] > ImportSpecifier[imported.name=/^Schema/]",
    ],
  ),
  "no-effect-run": ban(
    "Run Effects only at the edge.",
    "Do not run an Effect here. Return it, and let http/endpoint.ts (or a cron entrypoint) run it once with CurrentCaller provided.",
    ["CallExpression[callee.object.name='Effect'][callee.property.name=/^run/]"],
  ),
  "no-use-effect": ban(
    "Ban direct use of React effects outside the hooks directory.",
    "Do not use useEffect/useLayoutEffect here. Fetch data in a Server Component or server action, derive state during render, or use (or add) a named hook in frontend/hooks/.",
    [
      "ImportDeclaration[source.value='react'] ImportSpecifier[imported.name=/^use(Layout|Insertion)?Effect$/]",
      "MemberExpression[object.name='React'][property.name=/^use(Layout|Insertion)?Effect$/]",
    ],
  ),
  "no-raw-fetch": ban(
    "Ban raw fetch() outside the API client modules.",
    "Do not call fetch() directly. Use the typed wrappers in lib/server/data.ts (server) or lib/client/api-client.ts (browser).",
    ["CallExpression[callee.type='Identifier'][callee.name='fetch']"],
  ),
  "no-supabase-query": ban(
    "Ban Supabase table queries outside the backend.",
    "Do not query Supabase tables from the frontend. Add or use an Express endpoint and call it through lib/server/data.ts.",
    ["CallExpression[callee.property.name='from'][arguments.0.type='Literal'][callee.object.name!='Array'][callee.object.name!='Buffer']"],
  ),
  "no-per-call-intl": ban(
    "Ban building an Intl formatter on every call.",
    "Do not build an Intl formatter per call: it costs ~45 µs each time, ~60x the cost of reusing one (this took the weekly memo from 0.3 s to 3.5 s). Hoist `new Intl.DateTimeFormat(...)`/`new Intl.NumberFormat(...)` to a module-level constant and call `.format()`, or use the cached helpers in @css-atlas/shared/eastern-time. `toLocaleString`/`toLocaleDateString`/`toLocaleTimeString` with an options argument build a new formatter too.",
    [
      ":function NewExpression[callee.object.name='Intl']",
      "CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/][arguments.length>=2]",
    ],
  ),
  "no-disable-comment": {
    meta: {
      type: "problem",
      docs: { description: "Ban inline eslint-disable comments." },
      schema: [],
      messages: {
        banned:
          "Do not switch lint off inline. Fix the code. A file that broke a rule before the rule existed is grandfathered in eslint-baseline.json, which only shrinks.",
      },
    },
    create(context) {
      return {
        Program() {
          for (const comment of context.sourceCode.getAllComments()) {
            if (/^\s*eslint-(disable|enable)\b/.test(comment.value)) context.report({ loc: comment.loc, messageId: "banned" });
          }
        },
      };
    },
  },
};

export default { meta: { name: "eslint-plugin-atlas" }, rules };

/**
 * Turn a baseline ({ ruleId: [files] }) into flat-config blocks that switch
 * each rule off for its grandfathered files only. Set ATLAS_LINT_NO_BASELINE=1
 * to lint as if nothing were grandfathered (used by tools/lint-baseline.mjs).
 */
export function baselineOverrides(baseline) {
  if (process.env.ATLAS_LINT_NO_BASELINE === "1") return [];
  return Object.entries(baseline)
    .filter(([, files]) => files.length > 0)
    .map(([rule, files]) => ({ files: files.map(escapeGlob), rules: { [rule]: "off" } }));
}

/** Baseline entries are literal paths; Next.js routes contain glob characters ([uid], (group)). */
function escapeGlob(file) {
  return file.replace(/[[\](){}*?!@+]/g, "\\$&");
}
