[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / MenteeReview

# Interface: MenteeReview

Defined in: [backend/src/models/mentee-review.model.ts:305](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L305)

Authorized selected-week review as the services compose it, with `Date`
evidence. The contract's `MenteeReview` is the wire form.

## Properties

### asOf

> **asOf**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:306](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L306)

***

### mentee

> **mentee**: `object`

Defined in: [backend/src/models/mentee-review.model.ts:307](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L307)

#### uid

> `readonly` **uid**: `string` = `Schema.String`

#### fullName

> `readonly` **fullName**: `string` = `Schema.String`

#### email

> `readonly` **email**: `string`

Roster contact for follow-up drafts; null disables launch.

#### cohort?

> `readonly` `optional` **cohort?**: `number`

Entering cohort year from the roster. Optional so older responses keep the freshman-cutoff fallback.

***

### calendar

> **calendar**: `object`

Defined in: [backend/src/models/mentee-review.model.ts:308](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L308)

#### semesterId

> `readonly` **semesterId**: `string`

#### semesterStart

> `readonly` **semesterStart**: `string`

Program-local semester bounds, ISO, or null when there is no active semester.

#### semesterEnd

> `readonly` **semesterEnd**: `string`

#### currentWeek

> `readonly` **currentWeek**: `number`

#### weeks

> `readonly` **weeks**: readonly `object`[]

#### noActiveWeek

> `readonly` **noActiveWeek**: `boolean` = `Schema.Boolean`

True when there is no active semester or the collection year has not started.

***

### currentWeek

> **currentWeek**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:309](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L309)

***

### selectedWeek

> **selectedWeek**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:310](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L310)

***

### semesterGrid

> **semesterGrid**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<[`WeekReviewSummary`](WeekReviewSummary.md)[]\>

Defined in: [backend/src/models/mentee-review.model.ts:312](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L312)

Per-instructional-week summaries for the grid; error when attendance could not be read.

***

### selectedWeekReview

> **selectedWeekReview**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<[`WeekReviewSummary`](WeekReviewSummary.md)\>

Defined in: [backend/src/models/mentee-review.model.ts:314](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L314)

The selected week's shared summary consumed by the four cards.

***

### latestGrades

> **latestGrades**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<[`LatestGradesSummary`](LatestGradesSummary.md)\>

Defined in: [backend/src/models/mentee-review.model.ts:316](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L316)

This and last Eastern calendar week's grades, independent of the selected week.

***

### meetingPreference

> **meetingPreference**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<\{ `weekday`: `number`; `meetingTime`: `string`; \}\>

Defined in: [backend/src/models/mentee-review.model.ts:318](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L318)

The signed-in TL's own weekday/time for this pair (independent of the selected week).
