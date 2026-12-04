[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/form-logs](../README.md) / getMcfByUids

# Variable: getMcfByUids

> `const` **getMcfByUids**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `uids`: `optional`\<`$Array`\<`String`\>\>; `field`: `optional`\<`Literals`\<readonly \[`"mentor_uid"`, `"mentee_uid"`\]\>\>; \}\>, `$Array`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `mentor_name`: `NullOr`\<`String`\>; `mentor_uid`: `NullOr`\<`String`\>; `mentee_name`: `NullOr`\<`String`\>; `mentee_uid`: `NullOr`\<`String`\>; `meeting_date`: `NullOr`\<`String`\>; `meeting_time`: `NullOr`\<`String`\>; `met_in_person`: `NullOr`\<`String`\>; `reason_no_meeting`: `NullOr`\<`String`\>; `tasks_completed`: `NullOr`\<`String`\>; `meeting_notes`: `NullOr`\<`String`\>; `tutoring_status`: `NullOr`\<`String`\>; `needs_tutor`: `NullOr`\<`String`\>; `support_rank`: `NullOr`\<`String`\>; `submitted_by_email`: `NullOr`\<`String`\>; \}\>\>\>

Defined in: [shared/contracts/form-logs.ts:173](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/form-logs.ts#L173)

MCF submissions for many scholars, matched on mentor (default) or mentee. No uids answers an empty list.
