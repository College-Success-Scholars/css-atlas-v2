[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / validate

# Function: validate()

> **validate**\<`S`\>(`schema`, `value`): [`Validated`](../type-aliases/Validated.md)\<`S`\[`"Type"`\]\>

Defined in: [shared/contract.ts:228](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L228)

Validate one value against a contract schema, reporting the first problem and all of them.

## Type Parameters

### S

`S` *extends* [`ContractSchema`](../type-aliases/ContractSchema.md)

## Parameters

### schema

`S`

### value

`unknown`

## Returns

[`Validated`](../type-aliases/Validated.md)\<`S`\[`"Type"`\]\>
