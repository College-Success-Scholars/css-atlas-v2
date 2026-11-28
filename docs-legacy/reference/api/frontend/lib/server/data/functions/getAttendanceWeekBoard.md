[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/data](../README.md) / getAttendanceWeekBoard

# Function: getAttendanceWeekBoard()

> **getAttendanceWeekBoard**(`weekNum`, `kind`): `Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `kind`: `"front_desk"` \| `"study_session"`; `rows`: readonly `object`[]; `summary`: \{ `scholar_count`: `number`; `at_or_above_90`: `number`; `below_75`: `number`; \}; \}\>

Defined in: [frontend/lib/server/data.ts:215](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/data.ts#L215)

## Parameters

### weekNum

`number`

### kind

`"front_desk"` \| `"study_session"`

## Returns

`Promise`\<\{ `week_num`: `number`; `week_start`: `string`; `kind`: `"front_desk"` \| `"study_session"`; `rows`: readonly `object`[]; `summary`: \{ `scholar_count`: `number`; `at_or_above_90`: `number`; `below_75`: `number`; \}; \}\>
