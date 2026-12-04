[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/components/personal/utils](../README.md) / FormStatusResult

# Type Alias: FormStatusResult

> **FormStatusResult** = `object`

Defined in: [frontend/components/personal/utils.ts:65](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L65)

## Properties

### formType

> **formType**: [`FormType`](FormType.md)

Defined in: [frontend/components/personal/utils.ts:66](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L66)

***

### status

> **status**: [`FormStatus`](FormStatus.md)

Defined in: [frontend/components/personal/utils.ts:67](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L67)

***

### submittedAt

> **submittedAt**: `string` \| `null`

Defined in: [frontend/components/personal/utils.ts:68](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L68)

***

### isLate

> **isLate**: `boolean`

Defined in: [frontend/components/personal/utils.ts:69](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L69)

***

### daysOverdue

> **daysOverdue**: `number`

Defined in: [frontend/components/personal/utils.ts:70](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L70)

***

### hoursLeft

> **hoursLeft**: `number`

Defined in: [frontend/components/personal/utils.ts:71](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L71)

***

### daysLeft

> **daysLeft**: `number`

Defined in: [frontend/components/personal/utils.ts:73](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L73)

Calendar days until the deadline in campus (Eastern) time.

***

### submission

> **submission**: [`WahfRow`](../../../../lib/types/supabase/type-aliases/WahfRow.md) \| [`McfRow`](../../../../lib/types/supabase/type-aliases/McfRow.md) \| [`WplRow`](../../../../lib/types/supabase/type-aliases/WplRow.md) \| `null`

Defined in: [frontend/components/personal/utils.ts:74](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L74)

***

### completedCount

> **completedCount**: `number`

Defined in: [frontend/components/personal/utils.ts:76](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L76)

Distinct mentees with an MCF this week (MCF only; 0/1 for WAHF/WPL).

***

### requiredCount

> **requiredCount**: `number`

Defined in: [frontend/components/personal/utils.ts:81](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L81)

Forms owed this week. MCF uses roster `mentee_count` (≤0 including −1 = none owed).
WAHF/WPL always owe 1.
