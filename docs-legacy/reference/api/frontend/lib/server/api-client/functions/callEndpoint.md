[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/api-client](../README.md) / callEndpoint

# Function: callEndpoint()

> **callEndpoint**\<`E`\>(`contract`, ...`__namedParameters`): `Promise`\<[`EndpointOutput`](../../../../../shared/contract/type-aliases/EndpointOutput.md)\<`E`\>\>

Defined in: [frontend/lib/server/api-client.ts:173](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/api-client.ts#L173)

## Type Parameters

### E

`E` *extends* [`Endpoint`](../../../../../shared/contract/interfaces/Endpoint.md)\<[`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md)\>

## Parameters

### contract

`E`

### \_\_namedParameters

...`RequestArgs`\<`E`\>

## Returns

`Promise`\<[`EndpointOutput`](../../../../../shared/contract/type-aliases/EndpointOutput.md)\<`E`\>\>
