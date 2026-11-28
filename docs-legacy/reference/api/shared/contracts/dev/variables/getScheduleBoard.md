[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / getScheduleBoard

# Variable: getScheduleBoard

> `const` **getScheduleBoard**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `scholars`: `$Array`\<`Struct`\<\{ `uid`: `String`; `name`: `String`; `cohort`: `NullOr`\<`Number`\>; `classYearLabel`: `NullOr`\<`Literals`\<readonly \[`"Freshman"`, `"Sophomore"`\]\>\>; `fd_required`: `Number`; `ss_required`: `Number`; `shifts`: `$Array`\<`Struct`\<\{ `id`: `String`; `kind`: `Literals`\<readonly \[..., ...\]\>; `dayOfWeek`: `Number`; `startTime`: `String`; `endTime`: `String`; \}\>\>; \}\>\>; \}\>\>

Defined in: [shared/contracts/dev.ts:207](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L207)

Hour-eligible scholars with their standing front desk and study session shifts.
