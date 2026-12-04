[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/server/api-client](../README.md) / downloadEndpoint

# Function: downloadEndpoint()

> **downloadEndpoint**\<`E`\>(`contract`, ...`__namedParameters`): `Promise`\<`Response`\>

Defined in: [frontend/lib/server/api-client.ts:185](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/server/api-client.ts#L185)

Fetch a contract-backed download (e.g. a PDF export) and return the raw
Response, so a route handler can stream it or forward its error status.

## Type Parameters

### E

`E` *extends* [`Endpoint`](../../../../../shared/contract/interfaces/Endpoint.md)\<[`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md)\>

## Parameters

### contract

`E`

### \_\_namedParameters

...`RequestArgs`\<`E`\>

## Returns

`Promise`\<`Response`\>
