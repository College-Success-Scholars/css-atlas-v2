[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / me

# Variable: me

> `const` **me**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `user`: `Struct`\<\{ `id`: `String`; `email`: `NullOr`\<`String`\>; \}\>; `profile`: `NullOr`\<`Struct`\<\{ `app_role`: `NullOr`\<`String`\>; `email`: `NullOr`\<`String`\>; \}\>\>; `activeTestProfileId`: `NullOr`\<`String`\>; `isActingAsTestProfile`: `Boolean`; \}\>\>

Defined in: [shared/contracts/dev.ts:76](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L76)

Who the backend thinks is calling, and whether they are acting as a test profile.
