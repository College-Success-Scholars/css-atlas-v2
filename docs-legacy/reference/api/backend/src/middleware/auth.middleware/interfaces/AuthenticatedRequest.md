[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/middleware/auth.middleware](../README.md) / AuthenticatedRequest

# Interface: AuthenticatedRequest

Defined in: [backend/src/middleware/auth.middleware.ts:34](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L34)

## Extends

- `Request`

## Properties

### authUser?

> `optional` **authUser?**: `object`

Defined in: [backend/src/middleware/auth.middleware.ts:35](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L35)

#### id

> **id**: `string`

#### email?

> `optional` **email?**: `string`

***

### profile?

> `optional` **profile?**: [`ProfilesRow`](../../../models/user.model/type-aliases/ProfilesRow.md)

Defined in: [backend/src/middleware/auth.middleware.ts:37](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L37)

Effective profile (real or test overlay).

***

### realProfile?

> `optional` **realProfile?**: [`ProfilesRow`](../../../models/user.model/type-aliases/ProfilesRow.md)

Defined in: [backend/src/middleware/auth.middleware.ts:39](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L39)

Developer's own merged profile — never overlaid.

***

### activeTestProfileId?

> `optional` **activeTestProfileId?**: `string`

Defined in: [backend/src/middleware/auth.middleware.ts:40](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L40)

***

### isActingAsTestProfile?

> `optional` **isActingAsTestProfile?**: `boolean`

Defined in: [backend/src/middleware/auth.middleware.ts:41](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L41)

***

### accessToken?

> `optional` **accessToken?**: `string`

Defined in: [backend/src/middleware/auth.middleware.ts:43](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/middleware/auth.middleware.ts#L43)

Raw bearer token — available after auth middleware runs.
