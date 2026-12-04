[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/auth](../README.md) / createProfile

# Variable: createProfile

> `const` **createProfile**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `first_name`: `Trim`; `last_name`: `Trim`; `student_id`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `phone_number`: `optional`\<`NullOr`\<`String`\>\>; `cohort`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `$Record`\<`String`, `Unknown`\>\>

Defined in: [shared/contracts/auth.ts:64](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/auth.ts#L64)

Create the caller's own scholar profile. Needs a UMD email and no existing profile.
