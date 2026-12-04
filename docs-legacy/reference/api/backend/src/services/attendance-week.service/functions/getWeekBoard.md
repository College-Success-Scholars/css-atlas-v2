[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/attendance-week.service](../README.md) / getWeekBoard

# Function: getWeekBoard()

> **getWeekBoard**(`weekNum`, `kind`): `Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `kind`: `"front_desk"` \| `"study_session"`; `rows`: readonly `object`[]; `summary`: \{ `scholar_count`: `number`; `at_or_above_90`: `number`; `below_75`: `number`; \}; \}\>

Defined in: [backend/src/services/attendance-week.service.ts:371](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/attendance-week.service.ts#L371)

## Parameters

### weekNum

`number`

### kind

`"front_desk"` \| `"study_session"`

## Returns

`Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `kind`: `"front_desk"` \| `"study_session"`; `rows`: readonly `object`[]; `summary`: \{ `scholar_count`: `number`; `at_or_above_90`: `number`; `below_75`: `number`; \}; \}\>
