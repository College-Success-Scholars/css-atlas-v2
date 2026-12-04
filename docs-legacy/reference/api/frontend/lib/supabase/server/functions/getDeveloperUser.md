[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / getDeveloperUser

# Function: getDeveloperUser()

> **getDeveloperUser**(): `Promise`\<`User`\>

Defined in: [frontend/lib/supabase/server.ts:188](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L188)

Returns the current user if they have developer access, or null.
Developer access is determined by profile.app_role === 'developer' (merged profiles + user_roster).
app_role is not editable in the app; set it in SQL on public.profiles.
Uses the **real** Supabase profiles row (not the acting-as persona overlay).
That is intentional: `/dev` and developer capability must stay available while
acting as a scholar/TL test profile. For persona-aware role gates, use
`getCurrentProfile()` / `GET /api/auth/me` instead.

## Returns

`Promise`\<`User`\>
