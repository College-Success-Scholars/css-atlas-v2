[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / requireDeveloper

# Function: requireDeveloper()

> **requireDeveloper**(): `Promise`\<`User`\>

Defined in: [frontend/lib/supabase/server.ts:211](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L211)

Returns the current user or redirects to /dashboard. Use for routes that require developer access only.
Redirects to dashboard if the user is not a developer.

## Returns

`Promise`\<`User`\>
