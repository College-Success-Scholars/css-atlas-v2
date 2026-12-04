[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / Validated

# Type Alias: Validated\<T\>

> **Validated**\<`T`\> = \{ `ok`: `true`; `data`: `T`; \} \| \{ `ok`: `false`; `field`: `string`; `message`: `string`; `issues`: readonly [`ValidationIssue`](../interfaces/ValidationIssue.md)[]; \}

Defined in: [shared/contract.ts:210](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L210)

## Type Parameters

### T

`T`

## Union Members

### Type Literal

\{ `ok`: `true`; `data`: `T`; \}

***

### Type Literal

\{ `ok`: `false`; `field`: `string`; `message`: `string`; `issues`: readonly [`ValidationIssue`](../interfaces/ValidationIssue.md)[]; \}

#### ok

> `readonly` **ok**: `false`

#### field

> `readonly` **field**: `string`

The first failing field path ("" when the value as a whole is invalid).

#### message

> `readonly` **message**: `string`

The first failing message.

#### issues

> `readonly` **issues**: readonly [`ValidationIssue`](../interfaces/ValidationIssue.md)[]

Every problem found, in order.
