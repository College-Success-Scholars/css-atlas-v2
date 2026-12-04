[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/actions](../README.md) / upsertAttendanceExcuseAction

# Function: upsertAttendanceExcuseAction()

> **upsertAttendanceExcuseAction**(`input`): `Promise`\<\{ `success?`: `undefined`; `error`: `string`; \} \| \{ `error?`: `undefined`; `success`: `true`; \}\>

Defined in: [frontend/lib/server/actions.ts:235](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/actions.ts#L235)

Upsert a campus-week FD/SS excuse from the teams board.
Uses the server backend client (`BACKEND_URL`) so Railway does not need
`NEXT_PUBLIC_BACKEND_URL` inlined at image build time.

## Parameters

### input

`unknown`

## Returns

`Promise`\<\{ `success?`: `undefined`; `error`: `string`; \} \| \{ `error?`: `undefined`; `success`: `true`; \}\>
