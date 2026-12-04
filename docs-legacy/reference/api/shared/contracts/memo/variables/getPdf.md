[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/memo](../README.md) / getPdf

# Variable: getPdf

> `const` **getPdf**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ `week_num`: `optional`\<`Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>\>; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `contentType`: `String`; `filename`: `String`; `body`: `Uint8Array`; \}\>\>

Defined in: [shared/contracts/memo.ts:210](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/memo.ts#L210)

The Weekly Memo printout as a PDF; 503 if rendering fails.
