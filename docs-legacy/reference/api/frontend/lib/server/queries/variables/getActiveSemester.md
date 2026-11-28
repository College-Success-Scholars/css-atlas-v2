[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/queries](../README.md) / getActiveSemester

# Variable: getActiveSemester

> `const` **getActiveSemester**: () => `Promise`\<\{ `id`: `number`; `iso_week_offset`: `number`; `start_date`: `string`; `end_date`: `string`; \}\>

Defined in: [frontend/lib/server/queries.ts:34](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/queries.ts#L34)

Fetches GET /api/auth/semester. Use sparingly — prefer the server-owned time
frame (shared campus week calendar) for week bounds and navigation. Use this
when that time frame does not make sense (e.g. historical data, or the
collection year has not started yet).

## Returns

`Promise`\<\{ `id`: `number`; `iso_week_offset`: `number`; `start_date`: `string`; `end_date`: `string`; \}\>
