[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/theme/css-color](../README.md) / themeIntensity

# Function: themeIntensity()

> **themeIntensity**(`tokenVar`, `t`, `baseVar?`): `string`

Defined in: [frontend/lib/theme/css-color.ts:46](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/theme/css-color.ts#L46)

Theme-aware intensity blend for heatmaps (empty → token).
Uses `color-mix` so light/dark tokens update without hex interpolation.

## Parameters

### tokenVar

`string`

### t

`number`

### baseVar?

`string` = `cssColor.background`

## Returns

`string`
