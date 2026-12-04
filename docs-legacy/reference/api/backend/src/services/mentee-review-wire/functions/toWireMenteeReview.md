[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-wire](../README.md) / toWireMenteeReview

# Function: toWireMenteeReview()

> **toWireMenteeReview**(`review`): `object`

Defined in: [backend/src/services/mentee-review-wire.ts:81](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-wire.ts#L81)

## Parameters

### review

[`MenteeReview`](../../../models/mentee-review.model/interfaces/MenteeReview.md)

## Returns

### asOf

> `readonly` **asOf**: `string` = `Schema.String`

### mentee

> `readonly` **mentee**: `object` = `menteeReviewIdentity`

#### mentee.uid

> `readonly` **uid**: `string` = `Schema.String`

#### mentee.fullName

> `readonly` **fullName**: `string` = `Schema.String`

#### mentee.email

> `readonly` **email**: `string`

Roster contact for follow-up drafts; null disables launch.

#### mentee.cohort?

> `readonly` `optional` **cohort?**: `number`

Entering cohort year from the roster. Optional so older responses keep the freshman-cutoff fallback.

### calendar

> `readonly` **calendar**: `object` = `semesterCalendar`

#### calendar.semesterId

> `readonly` **semesterId**: `string`

#### calendar.semesterStart

> `readonly` **semesterStart**: `string`

Program-local semester bounds, ISO, or null when there is no active semester.

#### calendar.semesterEnd

> `readonly` **semesterEnd**: `string`

#### calendar.currentWeek

> `readonly` **currentWeek**: `number`

#### calendar.weeks

> `readonly` **weeks**: readonly `object`[]

#### calendar.noActiveWeek

> `readonly` **noActiveWeek**: `boolean` = `Schema.Boolean`

True when there is no active semester or the collection year has not started.

### currentWeek

> `readonly` **currentWeek**: `number`

### selectedWeek

> `readonly` **selectedWeek**: `number`

### semesterGrid

> `readonly` **semesterGrid**: \{ `ok`: `true`; `data`: readonly `object`[]; `loadedAt`: `string`; \} \| \{ `ok`: `false`; `error`: \{ `code`: `string`; `message`: `string`; `retriable`: `boolean`; \}; \}

Per-instructional-week summaries for the grid; an error when attendance could not be read.

### selectedWeekReview

> `readonly` **selectedWeekReview**: \{ `ok`: `true`; `data`: \{ `weekNumber`: `number`; `weekStart`: `string`; `weekEnd`: `string`; `phase`: `"current"` \| `"past"` \| `"future"`; `hours`: readonly `object`[]; `wahf`: \{ `status`: `"missing"` \| `"submitted"` \| `"pending"` \| `"unknown"`; `dueAt`: `string`; `submittedAt`: `string`; `onTime`: `boolean`; `submissionId`: `string`; \}; `tutoring`: \{ `status`: `"unknown"` \| `"recorded"` \| `"none"`; `recordedAttendance`: `boolean`; `reports`: readonly `object`[]; \}; \}; `loadedAt`: `string`; \} \| \{ `ok`: `false`; `error`: \{ `code`: `string`; `message`: `string`; `retriable`: `boolean`; \}; \}

The selected week's summary, shared by the four cards.

### latestGrades

> `readonly` **latestGrades**: \{ `ok`: `true`; `data`: \{ `status`: `"grades"` \| `"empty"` \| `"error"`; `submissionId`: `string`; `submittedAt`: `string`; `entries`: readonly `object`[]; \}; `loadedAt`: `string`; \} \| \{ `ok`: `false`; `error`: \{ `code`: `string`; `message`: `string`; `retriable`: `boolean`; \}; \}

This and last Eastern calendar week's grades, independent of the selected week.

### meetingPreference

> `readonly` **meetingPreference**: \{ `ok`: `true`; `data`: \{ `weekday`: `number`; `meetingTime`: `string`; \}; `loadedAt`: `string`; \} \| \{ `ok`: `false`; `error`: \{ `code`: `string`; `message`: `string`; `retriable`: `boolean`; \}; \}

The signed-in TL's own weekday and time for this pair (independent of the selected week).
