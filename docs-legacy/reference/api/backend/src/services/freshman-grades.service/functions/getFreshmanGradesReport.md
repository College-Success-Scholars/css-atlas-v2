[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/freshman-grades.service](../README.md) / getFreshmanGradesReport

# Function: getFreshmanGradesReport()

> **getFreshmanGradesReport**(`now?`): `Promise`\<\{ `throughWeek`: `number`; `scoredWeeks`: \{ `fromWeek`: `number`; `throughWeek`: `number`; \}; `weights`: \{ `fd`: `number`; `ss`: `number`; `wahf`: `number`; `outOfApp`: `number`; \}; `scholars`: readonly `object`[]; \}\>

Defined in: [backend/src/services/freshman-grades.service.ts:188](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/freshman-grades.service.ts#L188)

Freshman and sophomore grades from campus week 2 through the previous week.
Week 6 scores weeks 2–5. The current week and week 1 are ignored.
Minutes come from tickets plus scholar_week_excuses. WAHF uses the latest log for each week.

## Parameters

### now?

`Date` = `...`

## Returns

`Promise`\<\{ `throughWeek`: `number`; `scoredWeeks`: \{ `fromWeek`: `number`; `throughWeek`: `number`; \}; `weights`: \{ `fd`: `number`; `ss`: `number`; `wahf`: `number`; `outOfApp`: `number`; \}; `scholars`: readonly `object`[]; \}\>
