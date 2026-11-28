[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/memo-page.service](../README.md) / aggregateTeamLeaderMcfStats

# Function: aggregateTeamLeaderMcfStats()

> **aggregateTeamLeaderMcfStats**(`teamLeaderUids`, `mcfRowsWithLate`): `Map`\<`string`, \{ `count`: `number`; `hasLate`: `boolean`; `latestAt`: `string`; \}\>

Defined in: [backend/src/services/memo-page.service.ts:186](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/memo-page.service.ts#L186)

Mirrors getMcfFormLogsByUidAndWeek's mentor-or-mentee predicate using the
selected week's already-fetched rows, without issuing one query per leader.

## Parameters

### teamLeaderUids

`string`[]

### mcfRowsWithLate

[`FormLogRowWithLate`](../../../models/form-log.model/type-aliases/FormLogRowWithLate.md)\<\{ `id`: `string`; `created_at`: `string`; `mentor_name`: `string`; `mentor_uid`: `string`; `mentee_name`: `string`; `mentee_uid`: `string`; `meeting_date`: `string`; `meeting_time`: `string`; `met_in_person`: `string`; `reason_no_meeting`: `string`; `tasks_completed`: `string`; `meeting_notes`: `string`; `tutoring_status`: `string`; `needs_tutor`: `string`; `support_rank`: `string`; `submitted_by_email`: `string`; \}\>[]

## Returns

`Map`\<`string`, \{ `count`: `number`; `hasLate`: `boolean`; `latestAt`: `string`; \}\>
