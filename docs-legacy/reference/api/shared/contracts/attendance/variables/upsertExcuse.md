[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/attendance](../README.md) / upsertExcuse

# Variable: upsertExcuse

> `const` **upsertExcuse**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `scholar_uid`: `Trim`; `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `excuse_min`: `NullOr`\<`Number`\>; `description`: `decodeTo`\<`NullOr`\<`String`\>, `NullOr`\<`String`\>, `never`, `never`\>; \}\>, `Struct`\<\{ `scholar_uid`: `Trim`; `week_start`: `String`; `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `excuse_min`: `NullOr`\<`Number`\>; `description`: `NullOr`\<`String`\>; `updated_by`: `NullOr`\<`String`\>; `updated_at`: `String`; \}\>\>

Defined in: [shared/contracts/attendance.ts:146](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/attendance.ts#L146)

Create or replace one scholar's excuse for a campus week and kind.
