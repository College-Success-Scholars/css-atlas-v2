[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/auth](../README.md) / getMe

# Variable: getMe

> `const` **getMe**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `user`: `Struct`\<\{ `id`: `String`; `email`: `NullOr`\<`String`\>; \}\>; `profile`: `NullOr`\<`$Record`\<`String`, `Unknown`\>\>; `realProfile`: `optional`\<`NullOr`\<`$Record`\<`String`, `Unknown`\>\>\>; `activeTestProfileId`: `optional`\<`NullOr`\<`String`\>\>; `isActingAsTestProfile`: `optional`\<`Boolean`\>; \}\>\>

Defined in: [shared/contracts/auth.ts:48](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/auth.ts#L48)

The signed-in user, their effective profile, and (for developers) the real one and the persona in use.
