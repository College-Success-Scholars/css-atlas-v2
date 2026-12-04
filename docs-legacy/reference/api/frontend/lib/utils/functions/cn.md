[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/utils](../README.md) / cn

# Function: cn()

> **cn**(...`inputs`): `string`

Defined in: [frontend/lib/utils.ts:28](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/utils.ts#L28)

Merges Tailwind (or other) class names. Use for conditional or combined `className` values
(e.g. `cn('base', isActive && 'active', className)`). Resolves conflicts via tailwind-merge.

## Parameters

### inputs

...`ClassValue`[]

Class names, conditional classes, or arrays of the same

## Returns

`string`

Single merged class string
