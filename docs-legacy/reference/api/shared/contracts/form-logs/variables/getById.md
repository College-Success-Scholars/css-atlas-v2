[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/form-logs](../README.md) / getById

# Variable: getById

> `const` **getById**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `form_type`: `Literals`\<readonly \[`"mcf"`, `"wpl"`\]\>; `id`: `String`; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Union`\<readonly \[`Struct`\<\{ `id`: `String`; `created_at`: `String`; `mentor_name`: `NullOr`\<`String`\>; `mentor_uid`: `NullOr`\<`String`\>; `mentee_name`: `NullOr`\<`String`\>; `mentee_uid`: `NullOr`\<`String`\>; `meeting_date`: `NullOr`\<`String`\>; `meeting_time`: `NullOr`\<`String`\>; `met_in_person`: `NullOr`\<`String`\>; `reason_no_meeting`: `NullOr`\<`String`\>; `tasks_completed`: `NullOr`\<`String`\>; `meeting_notes`: `NullOr`\<`String`\>; `tutoring_status`: `NullOr`\<`String`\>; `needs_tutor`: `NullOr`\<`String`\>; `support_rank`: `NullOr`\<`String`\>; `submitted_by_email`: `NullOr`\<`String`\>; \}\>, `Struct`\<\{ `id`: `Number`; `created_at`: `NullOr`\<`String`\>; `full_name`: `NullOr`\<`String`\>; `scholar_uid`: `NullOr`\<`String`\>; `hours_worked`: `NullOr`\<`Number`\>; `projects`: `Unknown`; `met_with_all`: `NullOr`\<`String`\>; `explanation`: `NullOr`\<`String`\>; `submitted_by_email`: `NullOr`\<`String`\>; \}\>\]\>\>

Defined in: [shared/contracts/form-logs.ts:219](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/form-logs.ts#L219)

One MCF (uuid id) or WPL (numeric id) submission by id.
