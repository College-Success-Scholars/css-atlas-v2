[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/tutor-reports](../README.md) / getWeek

# Variable: getWeek

> `const` **getWeek**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `$Array`\<`Struct`\<\{ `id`: `Number`; `created_at`: `NullOr`\<`String`\>; `date`: `NullOr`\<`String`\>; `tutor_name`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `end_time`: `String`; `start_time`: `String`; `courses`: `$Array`\<`String`\>; `scholar_name`: `String`; `day_of_week`: `String`; \}\>\>\>

Defined in: [shared/contracts/tutor-reports.ts:31](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/tutor-reports.ts#L31)

Every recorded tutoring session in a campus week, with scholar names resolved.
