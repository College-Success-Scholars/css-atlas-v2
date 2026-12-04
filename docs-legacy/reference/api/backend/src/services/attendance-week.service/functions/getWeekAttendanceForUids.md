[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/attendance-week.service](../README.md) / getWeekAttendanceForUids

# Function: getWeekAttendanceForUids()

> **getWeekAttendanceForUids**(`weekNum`, `uids`): `Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `rows`: readonly `object`[]; \}\>

Defined in: [backend/src/services/attendance-week.service.ts:297](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/attendance-week.service.ts#L297)

Campus-week FD/SS minutes + excuses for specific scholars (mentees page).
Same ticket + scholar_week_excuses math as Memo / week boards.

## Parameters

### weekNum

`number`

### uids

readonly `string`[]

## Returns

`Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `rows`: readonly `object`[]; \}\>
