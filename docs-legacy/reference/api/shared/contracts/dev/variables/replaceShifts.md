[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / replaceShifts

# Variable: replaceShifts

> `const` **replaceShifts**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `uid`: `Trim`; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `shifts`: `$Array`\<`Struct`\<\{ `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `dayOfWeek`: `Number`; `startTime`: `String`; `endTime`: `String`; \}\>\>; \}\>, `Struct`\<\{ `uid`: `String`; `shifts`: `$Array`\<`Struct`\<\{ `id`: `String`; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `dayOfWeek`: `Number`; `startTime`: `String`; `endTime`: `String`; \}\>\>; \}\>\>

Defined in: [shared/contracts/dev.ts:215](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L215)

Replace a scholar's standing shifts for the active semester. An empty list clears them.
