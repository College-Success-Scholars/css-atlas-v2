[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/api-log](../README.md) / resolveBackendBaseUrl

# Function: resolveBackendBaseUrl()

> **resolveBackendBaseUrl**(`value`, `fallback?`): `string`

Defined in: [frontend/lib/api-log.ts:36](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/api-log.ts#L36)

Treat unset / blank env values as missing so Docker ARG="" does not become
an invalid `new URL()` base (Railway frontend image).

## Parameters

### value

`string`

### fallback?

`string` = `DEFAULT_LOCAL_BACKEND_URL`

## Returns

`string`
