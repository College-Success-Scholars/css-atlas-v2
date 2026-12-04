[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/attendance-week.service](../README.md) / upsertExcuse

# Function: upsertExcuse()

> **upsertExcuse**(`input`): `Effect`\<\{ `scholar_uid`: `string`; `week_start`: `string`; `week_num`: `number`; `kind`: `"front_desk"` \| `"study_session"`; `excuse_min`: `number`; `description`: `string`; `updated_by`: `string`; `updated_at`: `string`; \}, [`ValidationError`](../../../utils/domain-error/classes/ValidationError.md), [`CurrentCaller`](../../../context/current-caller/classes/CurrentCaller.md)\>

Defined in: [backend/src/services/attendance-week.service.ts:435](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/attendance-week.service.ts#L435)

Create, replace or clear one excuse. The input is already validated by the
attendance contract; who made the change and when come from CurrentCaller.

## Parameters

### input

#### scholar_uid

`string` = `scholarId`

#### week_num

`number` = `campusWeekNumber`

#### kind

`"front_desk"` \| `"study_session"` = `attendanceKind`

#### excuse_min

`number` = `...`

#### description

`string` = `optionalText`

## Returns

`Effect`\<\{ `scholar_uid`: `string`; `week_start`: `string`; `week_num`: `number`; `kind`: `"front_desk"` \| `"study_session"`; `excuse_min`: `number`; `description`: `string`; `updated_by`: `string`; `updated_at`: `string`; \}, [`ValidationError`](../../../utils/domain-error/classes/ValidationError.md), [`CurrentCaller`](../../../context/current-caller/classes/CurrentCaller.md)\>
