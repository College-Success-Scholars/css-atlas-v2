[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / endpoint

# Function: endpoint()

> **endpoint**\<`O`, `P`, `Q`, `B`\>(`definition`): [`Endpoint`](../interfaces/Endpoint.md)\<`P`, `Q`, `B`, `O`\>

Defined in: [shared/contract.ts:103](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L103)

Describe one JSON endpoint. Omitted `params`, `query` and `body` mean "none".

## Type Parameters

### O

`O` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md)

### P

`P` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = `Struct`\<\{ \}\>

### Q

`Q` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = `Struct`\<\{ \}\>

### B

`B` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = `Struct`\<\{ \}\>

## Parameters

### definition

`Definition`\<`P`, `Q`, `B`\> & `object`

## Returns

[`Endpoint`](../interfaces/Endpoint.md)\<`P`, `Q`, `B`, `O`\>
