[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/client/api-client](../README.md) / callEndpoint

# Function: callEndpoint()

> **callEndpoint**\<`E`\>(`contract`, ...`__namedParameters`): `Promise`\<\{ `error`: `string`; `ok`: `false`; `status`: `number`; \} \| \{ `data`: [`EndpointOutput`](../../../../../shared/contract/type-aliases/EndpointOutput.md); `ok`: `true`; \}\>

Defined in: [frontend/lib/client/api-client.ts:120](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/client/api-client.ts#L120)

Call a contract-backed endpoint from a Client Component. Path, method,
request shape and result type all come from the contract. Never rejects:
resolves to `{ ok: false, error, status }` on any failure.

## Type Parameters

### E

`E` *extends* [`Endpoint`](../../../../../shared/contract/interfaces/Endpoint.md)\<[`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md)\>

## Parameters

### contract

`E`

### \_\_namedParameters

...`RequestArgs`\<`E`\>

## Returns

`Promise`\<\{ `error`: `string`; `ok`: `false`; `status`: `number`; \} \| \{ `data`: [`EndpointOutput`](../../../../../shared/contract/type-aliases/EndpointOutput.md); `ok`: `true`; \}\>
