[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / buildGradeBreakdown

# Function: buildGradeBreakdown()

> **buildGradeBreakdown**(`wahfRows`, `submitterIds?`, `menteeUids?`): [`MemoGradeBreakdown`](../type-aliases/MemoGradeBreakdown.md)

Defined in: [backend/src/services/memo-page.service.ts:120](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L120)

Parse assignment grades from the latest WAHF per submitter so resubmits do not
duplicate. Defaults to every WAHF uid for the week (scholars and team leaders).
Pass `submitterIds` only when a caller needs a narrower roster.

## Parameters

### wahfRows

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>[]

### submitterIds?

`Set`\<`string`\>

### menteeUids?

`ReadonlySet`\<`string`\> = `...`

## Returns

[`MemoGradeBreakdown`](../type-aliases/MemoGradeBreakdown.md)
