[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/attendance](../README.md) / getWeekBoard

# Variable: getWeekBoard

> `const` **getWeekBoard**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `Struct`\<\{ `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `week_start`: `String`; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `rows`: `$Array`\<`Struct`\<\{ `scholar_uid`: `Trim`; `scholar_name`: `NullOr`\<`String`\>; `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `mon_min`: `Number`; `tues_min`: `Number`; `wed_min`: `Number`; `thurs_min`: `Number`; `fri_min`: `Number`; `logged_min`: `Number`; `excuse_min`: `Number`; `description`: `NullOr`\<`String`\>; `required_min`: `NullOr`\<`Number`\>; `effective_min`: `Number`; `completion_pct`: `NullOr`\<`Number`\>; \}\>\>; `summary`: `Struct`\<\{ `scholar_count`: `Number`; `at_or_above_90`: `Number`; `below_75`: `Number`; \}\>; \}\>\>

Defined in: [shared/contracts/attendance.ts:126](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/attendance.ts#L126)

GET the week board for one kind: every eligible scholar's minutes, excuse and completion.
