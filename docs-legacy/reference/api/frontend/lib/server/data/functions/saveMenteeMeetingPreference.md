[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / saveMenteeMeetingPreference

# Function: saveMenteeMeetingPreference()

> **saveMenteeMeetingPreference**(`uid`, `input`): `Promise`\<\{ `weekday`: `number`; `meetingTime`: `string`; \}\>

Defined in: [frontend/lib/server/data.ts:108](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L108)

PUT /api/auth/mentees/:uid/meeting-preference — save the caller's own weekday/time.

## Parameters

### uid

`string`

### input

#### weekday

`number` = `...`

#### meetingTime

`string` = `...`

## Returns

`Promise`\<\{ `weekday`: `number`; `meetingTime`: `string`; \}\>
