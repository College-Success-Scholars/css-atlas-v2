[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / evaluateHours

# Function: evaluateHours()

> **evaluateHours**(`params`): [`HourWeekSummary`](../../../models/mentee-review.model/interfaces/HourWeekSummary.md)

Defined in: [backend/src/services/mentee-review-evaluator.ts:212](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L212)

## Parameters

### params

#### kind

[`ShiftSessionKind`](../../../models/session-log.model/type-aliases/ShiftSessionKind.md)

#### targetMinutes

`number`

#### shifts

[`ScheduledShiftInput`](../../../models/mentee-review.model/interfaces/ScheduledShiftInput.md)[]

#### logs

[`LoggedIntervalInput`](../../../models/mentee-review.model/interfaces/LoggedIntervalInput.md)[]

#### weekStartMs

`number`

#### weekEndExclusiveMs

`number`

#### asOfMs

`number`

#### phase

`"current"` \| `"past"` \| `"future"`

#### nonTerminalDates

`ReadonlySet`\<`string`\>

#### openSignIns?

[`OpenSignInEvidence`](../../../models/mentee-review.model/interfaces/OpenSignInEvidence.md)[]

Sign-ins with no sign-out; listed for this week but never counted.

#### excuseMinutes?

`number`

Campus-week excuse minutes + note (`scholar_week_excuses`).

#### excuseDescription?

`string`

## Returns

[`HourWeekSummary`](../../../models/mentee-review.model/interfaces/HourWeekSummary.md)
