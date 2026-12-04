[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/auth/safe-next-path](../README.md) / getSafeInternalPath

# Function: getSafeInternalPath()

> **getSafeInternalPath**(`path`, `fallback?`): `string`

Defined in: [frontend/lib/auth/safe-next-path.ts:24](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/auth/safe-next-path.ts#L24)

Returns a safe in-app path for post-auth redirects. Rejects protocol-relative
and external URLs to avoid open redirects.

## Parameters

### path

`string`

### fallback?

`string` = `"/dashboard"`

## Returns

`string`
