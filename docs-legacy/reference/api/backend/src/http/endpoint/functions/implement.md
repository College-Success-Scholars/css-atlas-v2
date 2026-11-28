[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/http/endpoint](../README.md) / implement

# Function: implement()

> **implement**\<`E`, `Err`, `Req`\>(`contract`, `handler`): [`BoundEndpoint`](../interfaces/BoundEndpoint.md)

Defined in: [backend/src/http/endpoint.ts:129](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/http/endpoint.ts#L129)

Bind a handler to its contract.

## Type Parameters

### E

`E` *extends* [`Endpoint`](../../../../../shared/contract/interfaces/Endpoint.md)\<[`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md), [`ContractSchema`](../../../../../shared/contract/type-aliases/ContractSchema.md)\>

### Err

`Err` *extends* [`DomainError`](../../../utils/domain-error/type-aliases/DomainError.md) = [`DomainError`](../../../utils/domain-error/type-aliases/DomainError.md)

### Req

`Req` *extends* [`CurrentCaller`](../../../context/current-caller/classes/CurrentCaller.md) = `never`

## Parameters

### contract

`E`

### handler

[`Handler`](../type-aliases/Handler.md)\<`E`, `Err`, `Req`\>

## Returns

[`BoundEndpoint`](../interfaces/BoundEndpoint.md)
