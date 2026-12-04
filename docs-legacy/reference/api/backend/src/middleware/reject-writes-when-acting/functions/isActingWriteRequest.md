[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/middleware/reject-writes-when-acting](../README.md) / isActingWriteRequest

# Function: isActingWriteRequest()

> **isActingWriteRequest**(`req`): `boolean`

Defined in: [backend/src/middleware/reject-writes-when-acting.ts:25](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/reject-writes-when-acting.ts#L25)

Returns true when the request should be blocked while acting as a test profile.
Exported for unit tests.

## Parameters

### req

[`AuthenticatedRequest`](../../auth.middleware/interfaces/AuthenticatedRequest.md)

## Returns

`boolean`
