[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/http/endpoint](../README.md) / Handler

# Type Alias: Handler\<E, Err, Req\>

> **Handler**\<`E`, `Err`, `Req`\> = (`input`, `caller`) => `Effect.Effect`\<[`EndpointResult`](../../../../../shared/contract/type-aliases/EndpointResult.md)\<`E`\>, `Err`, `Req`\> \| `Promise`\<[`EndpointResult`](../../../../../shared/contract/type-aliases/EndpointResult.md)\<`E`\>\>

Defined in: [backend/src/http/endpoint.ts:49](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/http/endpoint.ts#L49)

A handler receives validated input and the caller, and returns either
- an Effect that succeeds with the contract's output, may fail only with a
  DomainError, and may require only CurrentCaller; or
- a Promise of the output (unmigrated code; throw a DomainError to fail).

## Type Parameters

### E

`E` *extends* [`Endpoint`](../../../../../shared/contract/interfaces/Endpoint.md)

### Err

`Err` *extends* [`DomainError`](../../../utils/domain-error/type-aliases/DomainError.md) = [`DomainError`](../../../utils/domain-error/type-aliases/DomainError.md)

### Req

`Req` *extends* [`CurrentCaller`](../../../context/current-caller/classes/CurrentCaller.md) = `never`

## Parameters

### input

[`EndpointInput`](../../../../../shared/contract/type-aliases/EndpointInput.md)\<`E`\>

### caller

[`Caller`](../../../context/current-caller/interfaces/Caller.md)

## Returns

`Effect.Effect`\<[`EndpointResult`](../../../../../shared/contract/type-aliases/EndpointResult.md)\<`E`\>, `Err`, `Req`\> \| `Promise`\<[`EndpointResult`](../../../../../shared/contract/type-aliases/EndpointResult.md)\<`E`\>\>
