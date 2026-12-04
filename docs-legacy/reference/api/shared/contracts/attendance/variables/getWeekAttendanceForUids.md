[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/attendance](../README.md) / getWeekAttendanceForUids

# Variable: getWeekAttendanceForUids

> `const` **getWeekAttendanceForUids**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `uids`: `decodeTo`\<`$Array`\<`Trim`\>, `$Array`\<`String`\>, `never`, `never`\>; \}\>, `Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `week_start`: `String`; `rows`: `$Array`\<`Struct`\<\{ `scholar_uid`: `Trim`; `scholar_name`: `NullOr`\<`String`\>; `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `mon_min`: `Number`; `tues_min`: `Number`; `wed_min`: `Number`; `thurs_min`: `Number`; `fri_min`: `Number`; `logged_min`: `Number`; `excuse_min`: `Number`; `description`: `NullOr`\<`String`\>; `required_min`: `NullOr`\<`Number`\>; `effective_min`: `Number`; `completion_pct`: `NullOr`\<`Number`\>; \}\>\>; \}\>\>

Defined in: [shared/contracts/attendance.ts:136](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/attendance.ts#L136)

Front desk and study session rows for a specific set of scholars.
