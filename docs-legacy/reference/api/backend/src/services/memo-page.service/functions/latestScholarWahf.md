[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / latestScholarWahf

# Function: latestScholarWahf()

> **latestScholarWahf**(`scholarId`, `wahfRows`): [`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>

Defined in: [backend/src/services/memo-page.service.ts:47](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L47)

Latest weekly WAHF form-log row for a scholar, or null if none.

## Parameters

### scholarId

`string`

### wahfRows

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>[]

## Returns

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>
