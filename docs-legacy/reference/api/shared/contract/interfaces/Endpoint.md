[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / Endpoint

# Interface: Endpoint\<P, Q, B, O\>

Defined in: [shared/contract.ts:51](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L51)

## Type Parameters

### P

`P` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = [`ContractSchema`](../type-aliases/ContractSchema.md)

### Q

`Q` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = [`ContractSchema`](../type-aliases/ContractSchema.md)

### B

`B` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = [`ContractSchema`](../type-aliases/ContractSchema.md)

### O

`O` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md) = [`ContractSchema`](../type-aliases/ContractSchema.md)

## Properties

### kind

> `readonly` **kind**: [`EndpointKind`](../type-aliases/EndpointKind.md)

Defined in: [shared/contract.ts:57](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L57)

***

### method

> `readonly` **method**: [`HttpMethod`](../type-aliases/HttpMethod.md)

Defined in: [shared/contract.ts:58](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L58)

***

### path

> `readonly` **path**: `string`

Defined in: [shared/contract.ts:60](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L60)

Full path with Express-style params, e.g. "/api/attendance/week/:week_num".

***

### access

> `readonly` **access**: [`Access`](../type-aliases/Access.md)

Defined in: [shared/contract.ts:61](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L61)

***

### params

> `readonly` **params**: `P`

Defined in: [shared/contract.ts:62](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L62)

***

### query

> `readonly` **query**: `Q`

Defined in: [shared/contract.ts:63](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L63)

***

### body

> `readonly` **body**: `B`

Defined in: [shared/contract.ts:64](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L64)

***

### output

> `readonly` **output**: `O`

Defined in: [shared/contract.ts:65](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L65)

***

### status

> `readonly` **status**: `number`

Defined in: [shared/contract.ts:67](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L67)

Success status. Defaults to 200.

***

### headers

> `readonly` **headers**: `Readonly`\<`Record`\<`string`, `string`\>\>

Defined in: [shared/contract.ts:69](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L69)

Extra response headers, e.g. Cache-Control.
