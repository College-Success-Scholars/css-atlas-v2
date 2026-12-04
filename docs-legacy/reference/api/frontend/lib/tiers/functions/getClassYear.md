[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/tiers](../README.md) / getClassYear

# Function: getClassYear()

> **getClassYear**(`cohort`, `semesterStart`): `number`

Defined in: [frontend/lib/tiers.ts:50](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/tiers.ts#L50)

Academic class year: 0 = freshman, 1 = sophomore, 2 = junior, etc.
The academic year starts in August; a spring semester belongs to the
academic year that began the previous August.

Uses UTC parts because semester bounds are program-local midnights stored
as ISO instants (04:00/05:00Z), so the UTC calendar date always matches the
Eastern start date.

## Parameters

### cohort

`number`

### semesterStart

`Date`

## Returns

`number`
