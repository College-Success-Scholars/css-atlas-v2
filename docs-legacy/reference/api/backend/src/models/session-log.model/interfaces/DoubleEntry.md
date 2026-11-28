[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/session-log.model](../README.md) / DoubleEntry

# Interface: DoubleEntry

Defined in: [backend/src/models/session-log.model.ts:84](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L84)

## Properties

### scholarId

> **scholarId**: `string`

Defined in: [backend/src/models/session-log.model.ts:85](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L85)

***

### scholarName

> **scholarName**: `string`

Defined in: [backend/src/models/session-log.model.ts:86](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L86)

***

### studySession

> **studySession**: `object`

Defined in: [backend/src/models/session-log.model.ts:87](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L87)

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

Defined in: [backend/src/models/session-log.model.ts:88](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L88)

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

Defined in: [backend/src/models/session-log.model.ts:89](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L89)

***

### overlapStart

> **overlapStart**: `string`

Defined in: [backend/src/models/session-log.model.ts:90](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L90)

***

### overlapEnd

> **overlapEnd**: `string`

Defined in: [backend/src/models/session-log.model.ts:91](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L91)
