[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/users](../README.md) / directoryResponse

# Variable: directoryResponse

> `const` **directoryResponse**: `Union`\<readonly \[`Struct`\<\{ `view`: `Literal`\<`"flat"`\>; `members`: `$Array`\<`Struct`\<\{ `id`: `String`; `name`: `String`; `uid`: `NullOr`\<`String`\>; `cohort`: `NullOr`\<`Number`\>; `email`: `NullOr`\<`String`\>; `phoneNumber`: `NullOr`\<`String`\>; `teams`: `$Array`\<`String`\>; `programRole`: `NullOr`\<`String`\>; `isMentee`: `Boolean`; \}\>\>; `pagination`: `Struct`\<\{ `total`: `Number`; `range`: `Struct`\<\{ `start`: `Number`; `end`: `Number`; \}\>; `hasNext`: `Boolean`; `nextCursor`: `NullOr`\<`String`\>; \}\>; \}\>, `Struct`\<\{ `view`: `Literal`\<`"grouped"`\>; `total`: `Number`; `groups`: `$Array`\<`Struct`\<\{ `team`: `String`; `members`: `$Array`\<`Struct`\<\{ `id`: `String`; `name`: `String`; `uid`: `NullOr`\<...\>; `cohort`: `NullOr`\<...\>; `email`: `NullOr`\<...\>; `phoneNumber`: `NullOr`\<...\>; `teams`: `$Array`\<...\>; `programRole`: `NullOr`\<...\>; `isMentee`: `Boolean`; \}\>\>; `pagination`: `Struct`\<\{ `total`: `Number`; `range`: `Struct`\<\{ `start`: ...; `end`: ...; \}\>; `hasNext`: `Boolean`; `nextCursor`: `NullOr`\<`String`\>; \}\>; \}\>\>; \}\>\]\>

Defined in: [shared/contracts/users.ts:79](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/users.ts#L79)
