[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / buildMemoScholarAttendanceRows

# Function: buildMemoScholarAttendanceRows()

> **buildMemoScholarAttendanceRows**(`users`, `fdByUid`, `ssByUid`, `wahfRows?`, `complianceByScholarId?`, `teamLeaderByMenteeUid?`, `menteeUids?`): `object`

Defined in: [backend/src/services/memo-page.service.ts:216](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L216)

Merge roster requirements with compute-on-read minutes + scholar_week_excuses.
Empty tickets → 0 logged; excuse-only scholars still get completion from excuse_min.

## Parameters

### users

`object`[]

### fdByUid

`Map`\<`string`, [`CampusWeekAttendanceTotals`](../../../models/attendance-week.model/interfaces/CampusWeekAttendanceTotals.md)\>

### ssByUid

`Map`\<`string`, [`CampusWeekAttendanceTotals`](../../../models/attendance-week.model/interfaces/CampusWeekAttendanceTotals.md)\>

### wahfRows?

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `scholar_uid`: `string`; `scholar_name`: `string`; `team_leader_contact`: `string`; `tl_meeting_in_person`: `string`; `course_changes`: `string`; `assignment_grades`: \{\[`key`: `string`\]: `object`; \}; `missed_classes`: `string`; `missed_assignments`: `string`; `submitted_by_email`: `string`; `course_change_details`: `string`; \}\>[] = `[]`

### complianceByScholarId?

`Map`\<`string`, [`ScholarShiftCompliance`](../../../models/session-log.model/interfaces/ScholarShiftCompliance.md)\> = `...`

### teamLeaderByMenteeUid?

`Map`\<`string`, `string`\> = `...`

### menteeUids?

`ReadonlySet`\<`string`\> = `...`

## Returns

`object`

### scholars

> **scholars**: [`MemoScholarAttendanceRow`](../type-aliases/MemoScholarAttendanceRow.md)[]

### cohort2024

> **cohort2024**: `object`

#### cohort2024.total

> **total**: `number`

#### cohort2024.fdCompleteCount

> **fdCompleteCount**: `number`

#### cohort2024.ssCompleteCount

> **ssCompleteCount**: `number`

### cohort2025

> **cohort2025**: `object`

#### cohort2025.total

> **total**: `number`

#### cohort2025.fdCompleteCount

> **fdCompleteCount**: `number`

#### cohort2025.ssCompleteCount

> **ssCompleteCount**: `number`
