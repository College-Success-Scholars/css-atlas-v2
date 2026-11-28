[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/components/personal/utils](../README.md) / buildMcfMenteeOptions

# Function: buildMcfMenteeOptions()

> **buildMcfMenteeOptions**(`mentees`, `mcf`, `weekNum`): [`McfMenteeOption`](../type-aliases/McfMenteeOption.md)[]

Defined in: [frontend/components/personal/utils.ts:145](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/personal/utils.ts#L145)

Assigned mentees plus anyone who already has an MCF this campus week.
Duplicate logs for the same mentee keep the latest `created_at`.

## Parameters

### mentees

readonly `object`[]

### mcf

readonly `object`[]

### weekNum

`number`

## Returns

[`McfMenteeOption`](../type-aliases/McfMenteeOption.md)[]
