[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/form-status](../README.md) / isLate

# Function: isLate()

> **isLate**(`form`, `submittedAt`, `weekNum?`): `boolean`

Defined in: [shared/form-status.ts:40](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/form-status.ts#L40)

Whether a submission made at `submittedAt` is late: after the deadline of
campus week `weekNum` when given, otherwise of the week it was submitted in.
A submission outside the campus calendar is never late.

## Parameters

### form

[`RequiredForm`](../type-aliases/RequiredForm.md)

### submittedAt

`string` \| `Date`

### weekNum?

`number`

## Returns

`boolean`
