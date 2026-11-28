[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / fetchMenteeMcfPrefill

# Function: fetchMenteeMcfPrefill()

> **fetchMenteeMcfPrefill**(`uid`): `Promise`\<\{ `url`: `string`; `weekStart`: `string`; `generatedAt`: `string`; \}\>

Defined in: [frontend/lib/server/data.ts:119](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L119)

GET /api/auth/mentees/:uid/mcf-prefill — fresh click-time prefill for the
current week. Call on the user gesture; open the returned URL in a new tab.

## Parameters

### uid

`string`

## Returns

`Promise`\<\{ `url`: `string`; `weekStart`: `string`; `generatedAt`: `string`; \}\>
