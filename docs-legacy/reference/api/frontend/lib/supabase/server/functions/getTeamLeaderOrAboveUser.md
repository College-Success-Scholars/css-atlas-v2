[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / getTeamLeaderOrAboveUser

# Function: getTeamLeaderOrAboveUser()

> **getTeamLeaderOrAboveUser**(): `Promise`\<`User`\>

Defined in: [frontend/lib/supabase/server.ts:167](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L167)

Returns the current user if they have team_leader access or higher, or null.
Hierarchy: null < team_leader < developer. Use for routes that require team_leader or developer.

Role is taken from GET /api/auth/me (effective profile) so developer "acting as"
personas are honored the same way as sidebar gating and backend middleware.
Falls back to the Supabase profiles row when /api/auth/me is unavailable.

## Returns

`Promise`\<`User`\>
