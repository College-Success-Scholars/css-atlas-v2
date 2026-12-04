[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / upsertAttendanceExcuse

# Function: upsertAttendanceExcuse()

> **upsertAttendanceExcuse**(`excuse`): `Promise`\<\{ `scholar_uid`: `string`; `week_start`: `string`; `week_num`: `number`; `kind`: `"front_desk"` \| `"study_session"`; `excuse_min`: `number`; `description`: `string`; `updated_by`: `string`; `updated_at`: `string`; \}\>

Defined in: [frontend/lib/server/data.ts:232](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L232)

## Parameters

### excuse

#### scholar_uid

`string` = `scholarId`

#### week_num

`string` \| `number` = `campusWeekNumber`

#### kind

`"front_desk"` \| `"study_session"` = `attendanceKind`

#### excuse_min

`number` = `...`

#### description

`string` = `optionalText`

## Returns

`Promise`\<\{ `scholar_uid`: `string`; `week_start`: `string`; `week_num`: `number`; `kind`: `"front_desk"` \| `"study_session"`; `excuse_min`: `number`; `description`: `string`; `updated_by`: `string`; `updated_at`: `string`; \}\>
