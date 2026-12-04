[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / requireTeamLeaderOrAbove

# Function: requireTeamLeaderOrAbove()

> **requireTeamLeaderOrAbove**(): `Promise`\<`User`\>

Defined in: [frontend/lib/supabase/server.ts:199](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L199)

Returns the current user or redirects to /dashboard. Use for routes that require team_leader or higher.
Redirects if the user is not team_leader or developer.

## Returns

`Promise`\<`User`\>
