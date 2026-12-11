Lint, import-direction, type and CI checks enforce this repo's rules, and each error names the fix. Before you finish, run:

```bash
npm run guardrails
npm test
```

## Endpoints

Describe an endpoint once in `shared/contracts/<domain>.ts`, bind it with `implement()` in the controller, and call it from the frontend with `callEndpoint()`. New services return `Effect.Effect<Output, DomainError, CurrentCaller>`. Copy `shared/contracts/attendance.ts`, `backend/src/controllers/attendance-week.controller.ts` and `upsertExcuse` in `backend/src/services/attendance-week.service.ts`.

## Database

- If `npm run db:check` lists a migration as not applied, apply it before debugging anything, or report it as the blocker.
- A new migration's timestamp must also sort after versions that other branches applied to production (`supabase migration list --linked`).
- Never run `supabase migration repair --status reverted` to clear a remote-only version. Merge the branch it came from, or fetch its file.
