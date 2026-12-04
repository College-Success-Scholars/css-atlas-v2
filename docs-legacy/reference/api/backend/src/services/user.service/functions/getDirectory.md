[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/user.service](../README.md) / getDirectory

# Function: getDirectory()

> **getDirectory**(`query`): `Promise`\<\{ `view`: `"flat"`; `members`: readonly `object`[]; `pagination`: \{ `total`: `number`; `range`: \{ `start`: `number`; `end`: `number`; \}; `hasNext`: `boolean`; `nextCursor`: `string`; \}; \} \| \{ `view`: `"grouped"`; `total`: `number`; `groups`: readonly `object`[]; \}\>

Defined in: [backend/src/services/user.service.ts:190](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/user.service.ts#L190)

Reads only directory-facing columns through the request's RLS-scoped client.
Filtering and cursor pagination stay in memory because the roster is small and
a compound PostgREST cursor would be less reliable than this deterministic path.

## Parameters

### query

[`DirectoryQuery`](../../../models/user.model/type-aliases/DirectoryQuery.md)

## Returns

`Promise`\<\{ `view`: `"flat"`; `members`: readonly `object`[]; `pagination`: \{ `total`: `number`; `range`: \{ `start`: `number`; `end`: `number`; \}; `hasNext`: `boolean`; `nextCursor`: `string`; \}; \} \| \{ `view`: `"grouped"`; `total`: `number`; `groups`: readonly `object`[]; \}\>
