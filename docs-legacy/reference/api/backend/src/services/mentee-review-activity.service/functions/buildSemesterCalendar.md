[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-activity.service](../README.md) / buildSemesterCalendar

# Function: buildSemesterCalendar()

> **buildSemesterCalendar**(`params`): `object`

Defined in: [backend/src/services/mentee-review-activity.service.ts:147](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-activity.service.ts#L147)

## Parameters

### params

#### semester

\{ `id`: `number`; `start_date`: `string`; `end_date`: `string`; \}

#### semester.id

`number`

#### semester.start_date

`string`

#### semester.end_date

`string`

#### asOf

`Date`

## Returns

### semesterId

> `readonly` **semesterId**: `string`

### semesterStart

> `readonly` **semesterStart**: `string`

Program-local semester bounds, ISO, or null when there is no active semester.

### semesterEnd

> `readonly` **semesterEnd**: `string`

### currentWeek

> `readonly` **currentWeek**: `number`

### weeks

> `readonly` **weeks**: readonly `object`[]

### noActiveWeek

> `readonly` **noActiveWeek**: `boolean` = `Schema.Boolean`

True when there is no active semester or the collection year has not started.
