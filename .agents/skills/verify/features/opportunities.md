# Opportunities board

Everyone signed in shares career opportunities. A scholar's post waits for a team leader to approve it; a team leader's post goes live at once.

## Sub-features

- `opportunities-list` shows live posts with type, deadline, pay, location, majors and tags; search, type and field filters (the field filter opens on the viewer's own field from their majors, posts open to all majors always show, and `?field=<id>` from `shared/fields.ts` or `all` picks one); past-deadline posts fold behind a small "Show N past deadline" link.
- `opportunities-post` posts through the `Post opportunity` dialog (title, organization, type, link required).
- `opportunities-review` lets a team leader approve or reject posts under `Needs review`; a scholar sees their own under `Waiting for review`.
- `opportunities-manage` lets an author edit or remove their own post; a team leader may remove any post.
- `opportunities-load-error` shows "couldn't load" inside the dashboard when the API fails.

## How to get to it (user POV)

- Sign in, choose `Opportunities` in the sidebar (every role has it).

## Prerequisites

- `npm run db:check` passes for the target database. The board needs migration `20261205200000_career_opportunities.sql` (table columns and the `career_opportunities_created_by_fkey` foreign key the list query embeds). Without it the API answers 503 and the backend logs `Schema drift` with `PGRST200`.
- Two accounts with completed profiles: one with `app_role` team_leader (or above) and one scholar. Posting writes rows, so use a disposable database (local `supabase start`) unless the owner approves writes.

## Driving it with agent-browser

- **Board.** As the team leader, `AB open http://127.0.0.1:<port>/dashboard/opportunities`, `AB wait --text "Post opportunity"`, `AB snapshot`. Require heading `Opportunities` and button `Post opportunity`.
- **TL post goes live.** `AB find role button click --name "Post opportunity"`, fill labels `Title`, `Organization`, `Link to apply or learn more`; open combobox `Type` and click option `Research`. Take a fresh snapshot and click the dialog's `Post` button by its ref (a name search can hit the page button behind the dialog). Require the title in the list, then confirm the row has `status = approved`.
- **Scholar post waits.** In a second named session, sign in as the scholar and post the same way; the submit button is `Submit for review`. Require region `Waiting for review` listing the post, and `status = pending`.
- **TL approves.** Back in the team leader's session, reopen the board. Require region `Needs review`, click `Approve`, and require the toast `"<title>" is live` and `status = approved` with `reviewed_by` set.
- **Load error.** With the migration missing, require the `alert` "couldn't load" inside the dashboard chrome (sidebar still present), not a Next.js error page.

## Gotchas

- Section headings are styled uppercase, so `wait --text` with the mixed-case words can time out; use a snapshot and match `NEEDS REVIEW` or the region name.
- Date inputs do not take `fill`; leave the deadline empty or set it through the date picker.
- A scholar usually cannot read other profiles, so "Shared by <name>" may be blank for them. That is RLS, not a bug.
- Previewing a field as a developer: act as one of the "Scholar · <field>" test personas (migration `20261206120000_dev_persona_majors.sql`), or open `/dashboard/opportunities?field=<id>`.
