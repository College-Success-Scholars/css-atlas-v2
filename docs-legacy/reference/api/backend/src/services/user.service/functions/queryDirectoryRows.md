[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/user.service](../README.md) / queryDirectoryRows

# Function: queryDirectoryRows()

> **queryDirectoryRows**(`rows`, `query`, `menteeUids?`): \{ `view`: `"flat"`; `members`: readonly `object`[]; `pagination`: \{ `total`: `number`; `range`: \{ `start`: `number`; `end`: `number`; \}; `hasNext`: `boolean`; `nextCursor`: `string`; \}; \} \| \{ `view`: `"grouped"`; `total`: `number`; `groups`: readonly `object`[]; \}

Defined in: [backend/src/services/user.service.ts:152](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/user.service.ts#L152)

Applies directory filtering and pagination after the RLS-scoped, restricted projection is read.

## Parameters

### rows

`DirectorySourceRow`[]

### query

[`DirectoryQuery`](../../../models/user.model/type-aliases/DirectoryQuery.md)

### menteeUids?

`ReadonlySet`\<`string`\> = `...`

## Returns

\{ `view`: `"flat"`; `members`: readonly `object`[]; `pagination`: \{ `total`: `number`; `range`: \{ `start`: `number`; `end`: `number`; \}; `hasNext`: `boolean`; `nextCursor`: `string`; \}; \} \| \{ `view`: `"grouped"`; `total`: `number`; `groups`: readonly `object`[]; \}
