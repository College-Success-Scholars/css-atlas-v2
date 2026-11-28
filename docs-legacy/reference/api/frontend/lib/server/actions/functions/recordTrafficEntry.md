[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/actions](../README.md) / recordTrafficEntry

# Function: recordTrafficEntry()

> **recordTrafficEntry**(`input`): `Promise`\<\{ `success?`: `undefined`; `error`: `string`; \} \| \{ `error?`: `undefined`; `success`: `true`; \}\>

Defined in: [frontend/lib/server/actions.ts:210](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/actions.ts#L210)

Record a foot-traffic entry from the public `/traffic` kiosk.
No auth required. Rejects extra fields; forces `traffic_type: "entry"`;
leaves `created_at` to the database default (no client-controlled timestamps).

## Parameters

### input

`unknown`

## Returns

`Promise`\<\{ `success?`: `undefined`; `error`: `string`; \} \| \{ `error?`: `undefined`; `success`: `true`; \}\>
