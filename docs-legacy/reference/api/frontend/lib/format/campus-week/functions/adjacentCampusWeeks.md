[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/format/campus-week](../README.md) / adjacentCampusWeeks

# Function: adjacentCampusWeeks()

> **adjacentCampusWeeks**(`weeks`, `selectedWeek`): `object`

Defined in: [frontend/lib/format/campus-week.ts:55](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/format/campus-week.ts#L55)

Previous is the greatest week below the selection; next is the smallest week above it.
Array order does not matter, so a newest-first list still moves left to an older week.

## Parameters

### weeks

`number`[]

### selectedWeek

`number`

## Returns

`object`

### prevWeek

> **prevWeek**: `number`

### nextWeek

> **nextWeek**: `number`
