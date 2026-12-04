[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/types/session-log](../README.md) / DoubleEntry

# Interface: DoubleEntry

Defined in: [frontend/lib/types/session-log.ts:19](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L19)

## Properties

### scholarId

> **scholarId**: `string`

Defined in: [frontend/lib/types/session-log.ts:20](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L20)

***

### scholarName

> **scholarName**: `string`

Defined in: [frontend/lib/types/session-log.ts:21](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L21)

***

### studySession

> **studySession**: `object`

Defined in: [frontend/lib/types/session-log.ts:22](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L22)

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

### frontDeskSession

> **frontDeskSession**: `object`

Defined in: [frontend/lib/types/session-log.ts:23](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L23)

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

### overlapMs

> **overlapMs**: `number`

Defined in: [frontend/lib/types/session-log.ts:24](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L24)

***

### overlapStart

> **overlapStart**: `string`

Defined in: [frontend/lib/types/session-log.ts:25](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L25)

***

### overlapEnd

> **overlapEnd**: `string`

Defined in: [frontend/lib/types/session-log.ts:26](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/session-log.ts#L26)
