[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/context/current-caller](../README.md) / Caller

# Interface: Caller

Defined in: [backend/src/context/current-caller.ts:16](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L16)

## Properties

### userId

> `readonly` **userId**: `string`

Defined in: [backend/src/context/current-caller.ts:17](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L17)

***

### email

> `readonly` **email**: `string`

Defined in: [backend/src/context/current-caller.ts:19](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L19)

The signed-in user's auth email (Supabase Auth), which may differ from any profile email.

***

### actorId

> `readonly` **actorId**: `string`

Defined in: [backend/src/context/current-caller.ts:21](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L21)

Who to record as having made a change: the effective profile's Scholar ID, else the auth user id.

***

### profile

> `readonly` **profile**: [`ProfilesRow`](../../../models/user.model/type-aliases/ProfilesRow.md)

Defined in: [backend/src/context/current-caller.ts:23](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L23)

Effective profile (a developer's test persona when acting as one).

***

### realProfile

> `readonly` **realProfile**: [`ProfilesRow`](../../../models/user.model/type-aliases/ProfilesRow.md)

Defined in: [backend/src/context/current-caller.ts:25](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L25)

The signed-in user's own profile; never a test persona.

***

### activeTestProfileId

> `readonly` **activeTestProfileId**: `string`

Defined in: [backend/src/context/current-caller.ts:27](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L27)

The test persona a developer is acting as, or null. When set, `profile` is that persona.

***

### isActingAsTestProfile

> `readonly` **isActingAsTestProfile**: `boolean`

Defined in: [backend/src/context/current-caller.ts:28](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L28)

***

### asOf

> `readonly` **asOf**: `Date`

Defined in: [backend/src/context/current-caller.ts:30](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/context/current-caller.ts#L30)

The request time, read once at the edge. Services never read the clock.
