[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/user.service](../README.md) / mapDirectoryPerson

# Function: mapDirectoryPerson()

> **mapDirectoryPerson**(`row`, `menteeUids?`): `object`

Defined in: [backend/src/services/user.service.ts:70](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/user.service.ts#L70)

## Parameters

### row

`DirectorySourceRow`

### menteeUids?

`ReadonlySet`\<`string`\> = `...`

## Returns

### id

> `readonly` **id**: `string` = `Schema.String`

### name

> `readonly` **name**: `string` = `Schema.String`

### uid

> `readonly` **uid**: `string`

### cohort

> `readonly` **cohort**: `number`

### email

> `readonly` **email**: `string`

### phoneNumber

> `readonly` **phoneNumber**: `string`

### teams

> `readonly` **teams**: readonly `string`[]

### programRole

> `readonly` **programRole**: `string`

### isMentee

> `readonly` **isMentee**: `boolean` = `Schema.Boolean`

True when `mentor_mentee` has at least one assignment. RLS hides this from non-leaders.
