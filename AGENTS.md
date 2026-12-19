Lint, import-direction, type and CI checks enforce this repo's rules, and each error names the fix. Before you finish, run:

```bash
npm run guardrails
npm test
```

## Endpoints

New endpoints go in AtlasApi (`shared/api/atlas.ts`), following the API design guide: plural kebab-case collections, standard methods, `/x/:id::verb` custom methods, `{ items, nextPageToken }` lists, errors from `shared/api/problems.ts`, and a row in `shared/api/policy.ts`. Implement the group with `HttpApiBuilder.group`, provide it in `backend/src/http/atlas-api.ts`, and call it from the frontend with `callApi()`. Copy `shared/api/events.ts` and `backend/src/controllers/event.controller.ts`. `shared/contracts/` is legacy: move routes out of it, never add to it.

## Database

- If `npm run db:check` lists a migration as not applied, apply it before debugging anything, or report it as the blocker.
- A new migration's timestamp must also sort after versions that other branches applied to production (`supabase migration list --linked`).
- Never run `supabase migration repair --status reverted` to clear a remote-only version. Merge the branch it came from, or fetch its file.
