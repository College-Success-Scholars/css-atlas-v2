[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/session-log.model](../README.md) / CleanedAndErroredResult

# Interface: CleanedAndErroredResult

Defined in: [backend/src/models/session-log.model.ts:51](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L51)

## Properties

### byScholarUid

> **byScholarUid**: `Map`\<`string`, \{ `cleaned`: `object`[]; `errored`: `object`[]; `scholarName`: `string`; \}\>

Defined in: [backend/src/models/session-log.model.ts:52](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L52)

***

### allCleaned

> **allCleaned**: `object`[]

Defined in: [backend/src/models/session-log.model.ts:60](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L60)

#### ticket

> `readonly` **ticket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### ticket.id

> `readonly` **id**: `string` = `Schema.String`

##### ticket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### ticket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### ticket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### ticket.action\_type

> `readonly` **action\_type**: `string`

##### ticket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### error?

> `readonly` `optional` **error?**: `"DOUBLE_EXIT"` \| `"DOUBLE_ENTER"` \| `"EXIT_BEFORE_ENTER"` \| `"EXIT_WITHOUT_ENTER"` \| `"ENTRY_WITHOUT_SAME_DAY_EXIT"`

#### pairedEntryAt?

> `readonly` `optional` **pairedEntryAt?**: `string`

***

### allErrored

> **allErrored**: `object`[]

Defined in: [backend/src/models/session-log.model.ts:61](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L61)

#### ticket

> `readonly` **ticket**: `object` = `sessionLogRow`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### ticket.id

> `readonly` **id**: `string` = `Schema.String`

##### ticket.created\_at

> `readonly` **created\_at**: `string` = `Schema.String`

##### ticket.scholar\_uid

> `readonly` **scholar\_uid**: `string`

##### ticket.scholar\_name?

> `readonly` `optional` **scholar\_name?**: `string`

##### ticket.action\_type

> `readonly` **action\_type**: `string`

##### ticket.session\_type?

> `readonly` `optional` **session\_type?**: `string`

#### error?

> `readonly` `optional` **error?**: `"DOUBLE_EXIT"` \| `"DOUBLE_ENTER"` \| `"EXIT_BEFORE_ENTER"` \| `"EXIT_WITHOUT_ENTER"` \| `"ENTRY_WITHOUT_SAME_DAY_EXIT"`

#### pairedEntryAt?

> `readonly` `optional` **pairedEntryAt?**: `string`
