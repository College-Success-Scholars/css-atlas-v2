[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/supabase/server](../README.md) / createClient

# Function: createClient()

> **createClient**(): `Promise`\<`SupabaseClient`\<`any`, `"public"`, `"public"`, `any`, `any`\>\>

Defined in: [frontend/lib/supabase/server.ts:58](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/supabase/server.ts#L58)

Especially important if using Fluid compute: Don't put this client in a
global variable. Always create a new client within each function when using
it.

## Returns

`Promise`\<`SupabaseClient`\<`any`, `"public"`, `"public"`, `any`, `any`\>\>
