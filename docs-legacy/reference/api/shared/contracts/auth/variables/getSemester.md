[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/auth](../README.md) / getSemester

# Variable: getSemester

> `const` **getSemester**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `id`: `Number`; `iso_week_offset`: `NullOr`\<`Number`\>; `start_date`: `String`; `end_date`: `String`; \}\>\>

Defined in: [shared/contracts/auth.ts:77](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/auth.ts#L77)

The active semester row. Use sparingly: prefer the shared campus calendar
for week bounds, and this for historical data or the `semesters` row itself.
