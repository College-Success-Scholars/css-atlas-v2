[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/attendance-week.model](../README.md) / CampusWeekAttendance

# Interface: CampusWeekAttendance

Defined in: [backend/src/models/attendance-week.model.ts:40](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L40)

Shared compute-on-read payload for teams boards and Weekly Memo.

## Properties

### week\_num

> **week\_num**: `number`

Defined in: [backend/src/models/attendance-week.model.ts:41](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L41)

***

### week\_start

> **week\_start**: `string`

Defined in: [backend/src/models/attendance-week.model.ts:42](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L42)

***

### users

> **users**: `object`[]

Defined in: [backend/src/models/attendance-week.model.ts:43](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L43)

#### uid

> `readonly` **uid**: `string` = `Schema.String`

#### first\_name

> `readonly` **first\_name**: `string`

#### last\_name

> `readonly` **last\_name**: `string`

#### cohort

> `readonly` **cohort**: `number`

#### program\_role

> `readonly` **program\_role**: `string`

#### fd\_required

> `readonly` **fd\_required**: `number`

#### ss\_required

> `readonly` **ss\_required**: `number`

#### status

> `readonly` **status**: `string`

#### app\_role

> `readonly` **app\_role**: `string`

***

### fdByUid

> **fdByUid**: `Map`\<`string`, [`CampusWeekAttendanceTotals`](CampusWeekAttendanceTotals.md)\>

Defined in: [backend/src/models/attendance-week.model.ts:44](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L44)

***

### ssByUid

> **ssByUid**: `Map`\<`string`, [`CampusWeekAttendanceTotals`](CampusWeekAttendanceTotals.md)\>

Defined in: [backend/src/models/attendance-week.model.ts:45](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L45)

***

### fdSessions

> **fdSessions**: `object`[]

Defined in: [backend/src/models/attendance-week.model.ts:46](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L46)

#### scholarId

> `readonly` **scholarId**: `string` = `Schema.String`

#### scholarName

> `readonly` **scholarName**: `string`

#### entryTicket

> `readonly` **entryTicket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### entryTicket.id

> `readonly` **id**: `string` = `Schema.String`

##### entryTicket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### entryTicket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### entryTicket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### entryTicket.action\_type

> `readonly` **action\_type**: `string`

##### entryTicket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### exitTicket

> `readonly` **exitTicket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### exitTicket.id

> `readonly` **id**: `string` = `Schema.String`

##### exitTicket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### exitTicket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### exitTicket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### exitTicket.action\_type

> `readonly` **action\_type**: `string`

##### exitTicket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### entryAt

> `readonly` **entryAt**: `string` = `Schema.String`

#### exitAt

> `readonly` **exitAt**: `string` = `Schema.String`

#### durationMs

> `readonly` **durationMs**: `number` = `Schema.Number`

#### sessionType?

> `readonly` `optional` **sessionType?**: `string`

***

### ssSessions

> **ssSessions**: `object`[]

Defined in: [backend/src/models/attendance-week.model.ts:47](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/attendance-week.model.ts#L47)

#### scholarId

> `readonly` **scholarId**: `string` = `Schema.String`

#### scholarName

> `readonly` **scholarName**: `string`

#### entryTicket

> `readonly` **entryTicket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### entryTicket.id

> `readonly` **id**: `string` = `Schema.String`

##### entryTicket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### entryTicket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### entryTicket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### entryTicket.action\_type

> `readonly` **action\_type**: `string`

##### entryTicket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### exitTicket

> `readonly` **exitTicket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### exitTicket.id

> `readonly` **id**: `string` = `Schema.String`

##### exitTicket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### exitTicket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### exitTicket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### exitTicket.action\_type

> `readonly` **action\_type**: `string`

##### exitTicket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### entryAt

> `readonly` **entryAt**: `string` = `Schema.String`

#### exitAt

> `readonly` **exitAt**: `string` = `Schema.String`

#### durationMs

> `readonly` **durationMs**: `number` = `Schema.Number`

#### sessionType?

> `readonly` `optional` **sessionType?**: `string`
