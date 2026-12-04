[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / requireUserWithProfile

# Function: requireUserWithProfile()

> **requireUserWithProfile**(): `Promise`\<\{ `user`: `User`; `profile`: [`ProfilesRow`](../type-aliases/ProfilesRow.md); \}\>

Defined in: [frontend/lib/supabase/server.ts:138](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L138)

Like requireUser(), but also returns the profile from public.profiles (with linked user_roster).
Throws if not authenticated.

## Returns

`Promise`\<\{ `user`: `User`; `profile`: [`ProfilesRow`](../type-aliases/ProfilesRow.md); \}\>
