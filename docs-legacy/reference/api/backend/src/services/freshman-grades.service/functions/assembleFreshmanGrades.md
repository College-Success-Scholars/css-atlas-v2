[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/freshman-grades.service](../README.md) / assembleFreshmanGrades

# Function: assembleFreshmanGrades()

> **assembleFreshmanGrades**(`scholars`, `throughWeek`): `object`

Defined in: [backend/src/services/freshman-grades.service.ts:138](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/freshman-grades.service.ts#L138)

Enrolled freshmen and sophomores with required hours, FD/SS/WAHF as capped
weekly averages. Other cohorts and scholars who owe no hours are omitted.
No semester total.

## Parameters

### scholars

[`FreshmanGradeScholarInput`](../type-aliases/FreshmanGradeScholarInput.md)[]

### throughWeek

`number`

## Returns

### throughWeek

> `readonly` **throughWeek**: `number` = `Schema.Number`

Current campus week. 0 before the semester starts.

### scoredWeeks

> `readonly` **scoredWeeks**: `object`

Weeks that are scored: week 2 through the week before throughWeek.

#### scoredWeeks.fromWeek

> `readonly` **fromWeek**: `number` = `Schema.Number`

#### scoredWeeks.throughWeek

> `readonly` **throughWeek**: `number` = `Schema.Number`

### weights

> `readonly` **weights**: `object`

#### weights.fd

> `readonly` **fd**: `number` = `Schema.Number`

#### weights.ss

> `readonly` **ss**: `number` = `Schema.Number`

#### weights.wahf

> `readonly` **wahf**: `number` = `Schema.Number`

#### weights.outOfApp

> `readonly` **outOfApp**: `number` = `Schema.Number`

### scholars

> `readonly` **scholars**: readonly `object`[]
