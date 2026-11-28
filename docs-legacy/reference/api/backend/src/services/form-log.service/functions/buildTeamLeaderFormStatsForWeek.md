[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/form-log.service](../README.md) / buildTeamLeaderFormStatsForWeek

# Function: buildTeamLeaderFormStatsForWeek()

> **buildTeamLeaderFormStatsForWeek**(`teamLeaders`, `mcfRowsWithLate`, `whafRowsWithLate`, `wplRowsWithLate`): `object`[]

Defined in: [backend/src/services/form-log.service.ts:228](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/form-log.service.ts#L228)

## Parameters

### teamLeaders

`TeamLeaderInput`[]

### mcfRowsWithLate

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `mentor_name`: `string`; `mentor_uid`: `string`; `mentee_name`: `string`; `mentee_uid`: `string`; `meeting_date`: `string`; `meeting_time`: `string`; `met_in_person`: `string`; `reason_no_meeting`: `string`; `tasks_completed`: `string`; `meeting_notes`: `string`; `tutoring_status`: `string`; `needs_tutor`: `string`; `support_rank`: `string`; `submitted_by_email`: `string`; \}\>[]

### whafRowsWithLate

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>[]

### wplRowsWithLate

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `number`; `created_at`: `string`; `full_name`: `string`; `scholar_uid`: `string`; `hours_worked`: `number`; `projects`: `unknown`; `met_with_all`: `string`; `explanation`: `string`; `submitted_by_email`: `string`; \}\>[]

## Returns

`object`[]
