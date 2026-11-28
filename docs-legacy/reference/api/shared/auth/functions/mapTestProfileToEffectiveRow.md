[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/auth](../README.md) / mapTestProfileToEffectiveRow

# Function: mapTestProfileToEffectiveRow()

> **mapTestProfileToEffectiveRow**\<`T`\>(`realProfile`, `testProfile`): `T`

Defined in: [shared/auth.ts:104](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/auth.ts#L104)

Overlays a dev test profile onto the developer's real profile for effective identity.
Preserves the developer's auth id; student_id becomes roster_uid for data queries.

Clears nested `user_roster` so persona gates (e.g. mentee nav) cannot read the
developer's real mentee_count / mentee_uids via roster fallbacks.

## Type Parameters

### T

`T` *extends* `Record`\<`string`, `unknown`\>

## Parameters

### realProfile

`T`

### testProfile

#### id

`string` = `Schema.String`

#### label

`string` = `Schema.String`

#### roster_uid

`string` = `Schema.String`

#### program_role?

`string` = `...`

#### app_role?

`string` = `...`

#### first_name?

`string` = `...`

#### last_name?

`string` = `...`

#### cohort?

`number` = `...`

#### fd_required?

`number` = `...`

#### ss_required?

`number` = `...`

#### teams?

readonly `string`[] = `...`

#### mentee_uids?

readonly `string`[] = `...`

#### mentee_count?

`number` = `...`

## Returns

`T`
