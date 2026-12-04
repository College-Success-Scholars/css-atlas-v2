[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/traffic](../README.md) / getSessionsForWeek

# Variable: getSessionsForWeek

> `const` **getSessionsForWeek**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `$Array`\<`Struct`\<\{ `uid`: `String`; `entryAt`: `String`; `exitAt`: `String`; `durationMs`: `Number`; `assumedExit`: `optional`\<`Boolean`\>; \}\>\>\>

Defined in: [shared/contracts/traffic.ts:27](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/traffic.ts#L27)

Every check-in/out session in a campus week.
