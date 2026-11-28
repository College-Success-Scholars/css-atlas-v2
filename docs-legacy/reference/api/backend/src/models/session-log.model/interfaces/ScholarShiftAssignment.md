[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/session-log.model](../README.md) / ScholarShiftAssignment

# Interface: ScholarShiftAssignment

Defined in: [backend/src/models/session-log.model.ts:98](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L98)

## Properties

### id?

> `optional` **id?**: `string`

Defined in: [backend/src/models/session-log.model.ts:99](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L99)

***

### scholar\_id

> **scholar\_id**: `string`

Defined in: [backend/src/models/session-log.model.ts:100](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L100)

***

### semester\_id

> **semester\_id**: `string` \| `number`

Defined in: [backend/src/models/session-log.model.ts:102](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L102)

DB column is integer; JSON may arrive as number or string.

***

### session\_kind

> **session\_kind**: [`ShiftSessionKind`](../type-aliases/ShiftSessionKind.md)

Defined in: [backend/src/models/session-log.model.ts:103](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L103)

***

### day\_of\_week

> **day\_of\_week**: `number`

Defined in: [backend/src/models/session-log.model.ts:104](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L104)

***

### start\_time

> **start\_time**: `string`

Defined in: [backend/src/models/session-log.model.ts:105](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L105)

***

### end\_time

> **end\_time**: `string`

Defined in: [backend/src/models/session-log.model.ts:106](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L106)

***

### is\_active

> **is\_active**: `boolean`

Defined in: [backend/src/models/session-log.model.ts:107](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/session-log.model.ts#L107)
