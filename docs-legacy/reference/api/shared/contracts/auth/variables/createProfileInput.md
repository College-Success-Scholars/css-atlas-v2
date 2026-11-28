[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/auth](../README.md) / createProfileInput

# Variable: createProfileInput

> `const` **createProfileInput**: `Struct`\<\{ `first_name`: `Trim`; `last_name`: `Trim`; `student_id`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `phone_number`: `optional`\<`NullOr`\<`String`\>\>; `cohort`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>

Defined in: [shared/contracts/auth.ts:38](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/auth.ts#L38)

Self-service scholar onboarding. `student_id` and `cohort` may arrive as numeric strings.
