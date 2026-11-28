[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / download

# Function: download()

> **download**\<`P`, `Q`\>(`definition`): [`Endpoint`](../interfaces/Endpoint.md)\<`P`, `Q`, `Struct`\<\{ \}\>, `Struct`\<\{ `contentType`: `String`; `filename`: `String`; `body`: `Uint8Array`; \}\>\>

Defined in: [shared/contract.ts:121](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L121)

Describe an endpoint that answers with a file (PDF export and the like).

## Type Parameters

### P

`P` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = `Struct`\<\{ \}\>

### Q

`Q` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = `Struct`\<\{ \}\>

## Parameters

### definition

`Omit`\<`Definition`\<`P`, `Q`, `Empty`\>, `"body"`\>

## Returns

[`Endpoint`](../interfaces/Endpoint.md)\<`P`, `Q`, `Struct`\<\{ \}\>, `Struct`\<\{ `contentType`: `String`; `filename`: `String`; `body`: `Uint8Array`; \}\>\>
