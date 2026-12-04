[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / EndpointRequest

# Type Alias: EndpointRequest\<E\>

> **EndpointRequest**\<`E`\> = `Part`\<`"params"`, `E`\[`"params"`\]\[`"Encoded"`\]\> & `Part`\<`"query"`, `E`\[`"query"`\]\[`"Encoded"`\]\> & `Part`\<`"body"`, `E`\[`"body"`\]\[`"Encoded"`\]\>

Defined in: [shared/contract.ts:140](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L140)

What a caller sends. Parts with no fields may be omitted.

## Type Parameters

### E

`E` *extends* [`Endpoint`](../interfaces/Endpoint.md)
