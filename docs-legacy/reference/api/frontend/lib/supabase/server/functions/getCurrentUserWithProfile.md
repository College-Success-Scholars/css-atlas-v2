[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / getCurrentUserWithProfile

# Function: getCurrentUserWithProfile()

> **getCurrentUserWithProfile**(): `Promise`\<\{ `user`: `User`; `profile`: [`ProfilesRow`](../type-aliases/ProfilesRow.md); \}\>

Defined in: [frontend/lib/supabase/server.ts:111](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L111)

Returns the current auth user plus the matching row from `public.profiles` (if any),
with `user_roster` merged in for legacy fields. Matches by auth `user.id`.
Uses maybeSingle() so a missing profile returns null without error.

## Returns

`Promise`\<\{ `user`: `User`; `profile`: [`ProfilesRow`](../type-aliases/ProfilesRow.md); \}\>
