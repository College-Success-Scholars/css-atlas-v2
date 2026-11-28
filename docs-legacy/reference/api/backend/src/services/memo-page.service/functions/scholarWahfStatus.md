[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / scholarWahfStatus

# Function: scholarWahfStatus()

> **scholarWahfStatus**(`scholarId`, `wahfRows`): [`ScholarWahfStatus`](../type-aliases/ScholarWahfStatus.md)

Defined in: [backend/src/services/memo-page.service.ts:59](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L59)

Latest WAHF for a scholar this week: missing, on-time, or late.

## Parameters

### scholarId

`string`

### wahfRows

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>[]

## Returns

[`ScholarWahfStatus`](../type-aliases/ScholarWahfStatus.md)
