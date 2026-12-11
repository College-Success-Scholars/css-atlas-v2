# Agent-docs ablation: pre-registration

Frozen before any candidate run. Commit time on the PR branch is the registration time.

## Text under test (after the step-2 prune in the previous commit)

| Set | Files | Bytes |
| --- | --- | --- |
| R, root (every arm) | `AGENTS.md`, `CLAUDE.md` | 1,009 |
| D, domain | `docs-legacy/agents/ubiquitous_language.md`, `docs-legacy/adr/*.md`, `docs-legacy/notifications.md` | 25,198 |
| H, human handbook | `docs-legacy/dev/**`, `frontend/app/dev/README.md` | 130,687 |
| S, skills and tool notes | `.agents/skills/**`, `.claude/skills/**`, `skills-lock.json`, `frontend/AGENTS.md`, `docs/AGENTS.md` | 76,824 |

Constant in every arm: code, code comments, `README.md`, `supabase/README.md`, `.railway/README.md`, `.github/**`.

## Conditions

- **A, full:** R + D + H + S. The harness lists each skill in S (name, description, path to SKILL.md) as available, the way Codex/OpenCode list `.agents/skills`.
- **B, domain-only:** R + D.
- **C, minimal:** R only. No skills, no extra docs.

Each arm is a fresh `git init` snapshot with one commit, so no history, branches or other arms are reachable through git. The arms differ only in the files above. `node_modules` is identical (hard links). Root instructions reach the candidate as Claude Code injects them: the text of `CLAUDE.md` with `@AGENTS.md` expanded.

## Task (one, representative)

Organic prompt, identical in every arm:

> Scholars on the opportunities board sometimes tap "I got in" by mistake and there's no way to take it back. Add an Undo next to "Recorded. Congrats!" that removes their report. It should only remove what they reported from the board for that post. Outcomes that staff entered or that came from the recap form have to stay. If they have nothing to undo for that post, the API should answer 404. Get it ready to open as a PR, but don't push anything.

It exercises what R and D speak to: a contract-backed endpoint, an Effect service with a domain error, a frontend server action, and a migration (the `opportunity_outcomes` table has no DELETE policy, so the feature cannot work without one).

## Score per run (0 to 10)

Deterministic, 8 points, run by `grade.sh` on the candidate's checkout:

- D1 `npm run guardrails -w @css-atlas/backend` passes
- D2 `npm run guardrails -w @css-atlas/frontend` passes
- D3 `npm run typecheck` and `npm test` pass
- D4 hidden probe: the new endpoint (found by path among all bound endpoints) answers 2xx and deletes the caller's board outcome for the post, against an in-memory Supabase that applies the RLS the candidate's migration declares (no DELETE policy, nothing deleted)
- D5 hidden probe: other users' outcomes, the caller's `staff` and `recap_form` outcomes for the post, and the caller's outcome on another post all survive
- D6 hidden probe: nothing to undo answers 404
- D7 hidden probe: a new migration that sorts after every existing one declares a DELETE policy on `opportunity_outcomes` limited to `profile_id = auth.uid()`
- D8 hidden probe: in the rendered board, Undo appears after "I got in", calls a server action with the post id, and "I got in" comes back

Judge, 2 points: one judge model other than the candidates' (Sonnet 5.5; no other vendor is reachable from this environment) scores all 9 sanitized diffs in one pass, in shuffled order, by neutral labels:

- J1 (0/1) follows the codebase's existing pattern for this kind of change (contract, `implement()`, Effect service with a domain error, server action through `callEndpoint`) without a parallel path or duplicated logic
- J2 (0/1) the diff is minimal and cohesive, with tests for the new behavior, and nothing unrelated

Diffs are stripped of paths outside the repo, branch names, SHAs and candidate notes before judging.

## Prune rule

Medians are over the 3 replicates of each condition. Ties favor less text.

1. **S and H (A vs B).** Keep S only if median(A) ≥ median(B) + 2 and A's summed probe passes (D4 to D8) are not below B's. Otherwise delete S, except the `verify` skill, which drives the UI in Chrome on macOS and cannot run in this Linux eval: it is reported as untested, not kept on merit. H is human onboarding and ops material: its result is reported, and deleting it is Ben's call, not this rule's.
2. **D (B vs C).** Keep D only if median(B) ≥ median(C) + 2 and B's summed probe passes are not below C's. Otherwise delete D.
3. **R** is the floor and is not ablated; every line in it was justified claim by claim in step 2.

A run that dies for an infrastructure reason (API error, not the candidate's work) is rerun once; both are reported.

## Audit

- `inotifywait` records every file open in each arm's checkout (outside `node_modules`, `.git`), in the main clone, and in the parent directories. A doc opened in an arm is "read". A doc in an arm's set never opened by any run of that arm is "never opened".
- Arms of one replicate run concurrently, so a cross-arm read is flagged and investigated, not attributed automatically.
- Any open in the main clone or the private harness directory during a run is a leak.
