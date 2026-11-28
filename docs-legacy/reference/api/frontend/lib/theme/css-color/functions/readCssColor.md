[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/theme/css-color](../README.md) / readCssColor

# Function: readCssColor()

> **readCssColor**(`property`, `element?`): `string`

Defined in: [frontend/lib/theme/css-color.ts:35](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/theme/css-color.ts#L35)

Read a computed CSS color from the document root (client-only).
Useful when a library needs a resolved rgb/hex string instead of `var(--…)`.

## Parameters

### property

`string`

### element?

`Element` = `document.documentElement`

## Returns

`string`
