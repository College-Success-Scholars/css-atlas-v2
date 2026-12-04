[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / setActiveProfile

# Variable: setActiveProfile

> `const` **setActiveProfile**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `testProfileId`: `optional`\<`NullOr`\<`String`\>\>; \}\>, `Struct`\<\{ `user`: `Struct`\<\{ `id`: `String`; `email`: `NullOr`\<`String`\>; \}\>; `profile`: `NullOr`\<`$Record`\<`String`, `Unknown`\>\>; `realProfile`: `NullOr`\<`$Record`\<`String`, `Unknown`\>\>; `activeTestProfileId`: `NullOr`\<`String`\>; `isActingAsTestProfile`: `Boolean`; `isDeveloper`: `Boolean`; \}\>\>

Defined in: [shared/contracts/dev.ts:90](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L90)

Check that a test profile exists before the client sets its cookie. A null
`testProfileId` (or none) stops acting as a test profile.
