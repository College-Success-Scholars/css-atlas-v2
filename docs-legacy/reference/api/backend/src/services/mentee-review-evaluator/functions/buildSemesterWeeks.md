[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / buildSemesterWeeks

# Function: buildSemesterWeeks()

> **buildSemesterWeeks**(`params`): `object`[]

Defined in: [backend/src/services/mentee-review-evaluator.ts:628](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L628)

Program-local instructional weeks for the grid, derived from real semester
bounds plus the campus calendar. The collapsed winter-break week is included
as a neutral, non-selectable Break week rather than one giant Mon–Sun week.
Future weeks are non-selectable. Returns [] when there is no active semester.

## Parameters

### params

#### semesterStart

`Date`

#### semesterEnd

`Date`

#### asOf

`Date`

#### currentWeek

`number`

## Returns

`object`[]
