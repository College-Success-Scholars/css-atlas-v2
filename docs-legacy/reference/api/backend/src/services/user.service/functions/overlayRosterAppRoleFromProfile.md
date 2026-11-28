[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/user.service](../README.md) / overlayRosterAppRoleFromProfile

# Function: overlayRosterAppRoleFromProfile()

> **overlayRosterAppRoleFromProfile**(`roster`, `profileAppRole`): `object`

Defined in: [backend/src/services/user.service.ts:268](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/user.service.ts#L268)

Roster app_role is often unset; access control reads profiles.app_role.

## Parameters

### roster

#### id

`number` = `Schema.Number`

#### uid

`string` = `Schema.String`

#### created_at

`string` = `Schema.String`

#### first_name

`string` = `...`

#### last_name

`string` = `...`

#### phone_number

`string` = `...`

#### email

`string` = `...`

#### cohort

`number` = `...`

#### status

`string` = `...`

#### app_role

`string` = `...`

#### program_role

`string` = `...`

#### fd_required

`number` = `...`

#### ss_required

`number` = `...`

#### mentee_count

`number` = `...`

#### majors

readonly `string`[] = `...`

#### minors

readonly `string`[] = `...`

#### mentee_uids

readonly `string`[] = `...`

#### teams

readonly `string`[] = `...`

#### invite_accepted_at

`string` = `...`

#### invite_sent_at

`string` = `...`

### profileAppRole

`string`

## Returns

`object`

### id

> `readonly` **id**: `number` = `Schema.Number`

### uid

> `readonly` **uid**: `string` = `Schema.String`

### created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

### first\_name

> `readonly` **first\_name**: `string`

### last\_name

> `readonly` **last\_name**: `string`

### phone\_number

> `readonly` **phone\_number**: `string`

### email

> `readonly` **email**: `string`

### cohort

> `readonly` **cohort**: `number`

### status

> `readonly` **status**: `string`

### app\_role

> `readonly` **app\_role**: `string`

### program\_role

> `readonly` **program\_role**: `string`

### fd\_required

> `readonly` **fd\_required**: `number`

### ss\_required

> `readonly` **ss\_required**: `number`

### mentee\_count

> `readonly` **mentee\_count**: `number`

### majors

> `readonly` **majors**: readonly `string`[]

### minors

> `readonly` **minors**: readonly `string`[]

### mentee\_uids

> `readonly` **mentee\_uids**: readonly `string`[]

### teams

> `readonly` **teams**: readonly `string`[]

### invite\_accepted\_at

> `readonly` **invite\_accepted\_at**: `string`

### invite\_sent\_at

> `readonly` **invite\_sent\_at**: `string`
