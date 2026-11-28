[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/form-logs](../README.md) / getMcfWeekWithLate

# Variable: getMcfWeekWithLate

> `const` **getMcfWeekWithLate**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `$Array`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `mentor_name`: `NullOr`\<`String`\>; `mentor_uid`: `NullOr`\<`String`\>; `mentee_name`: `NullOr`\<`String`\>; `mentee_uid`: `NullOr`\<`String`\>; `meeting_date`: `NullOr`\<`String`\>; `meeting_time`: `NullOr`\<`String`\>; `met_in_person`: `NullOr`\<`String`\>; `reason_no_meeting`: `NullOr`\<`String`\>; `tasks_completed`: `NullOr`\<`String`\>; `meeting_notes`: `NullOr`\<`String`\>; `tutoring_status`: `NullOr`\<`String`\>; `needs_tutor`: `NullOr`\<`String`\>; `support_rank`: `NullOr`\<`String`\>; `submitted_by_email`: `NullOr`\<`String`\>; `isLate`: `Boolean`; \}\>\>\>

Defined in: [shared/contracts/form-logs.ts:148](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/form-logs.ts#L148)

Every submission in a campus week, each flagged late or on time.
