[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / requireUser

# Function: requireUser()

> **requireUser**(): `Promise`\<`User`\>

Defined in: [frontend/lib/supabase/server.ts:151](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L151)

Returns the current user or throws. Use for data that must never be
returned to unauthenticated users (e.g. private dashboard data).

## Returns

`Promise`\<`User`\>
