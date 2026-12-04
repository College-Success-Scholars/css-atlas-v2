[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / HourWeekSummary

# Interface: HourWeekSummary

Defined in: [backend/src/models/mentee-review.model.ts:191](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L191)

## Properties

### kind

> **kind**: [`ShiftSessionKind`](../../session-log.model/type-aliases/ShiftSessionKind.md)

Defined in: [backend/src/models/mentee-review.model.ts:192](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L192)

***

### assignmentAvailable

> **assignmentAvailable**: `boolean`

Defined in: [backend/src/models/mentee-review.model.ts:194](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L194)

True when at least one scheduled shift applies to this week.

***

### loggedMinutes

> **loggedMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:196](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L196)

Exact logged minutes (unrounded).

***

### excuseMinutes

> **excuseMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:201](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L201)

TL-entered excuse minutes for this campus week (`scholar_week_excuses`).
Count toward percent/band/overage; tiers still use logged only.

***

### excuseDescription

> **excuseDescription**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:203](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L203)

Free-text reason from scholar_week_excuses; null when unset.

***

### targetMinutes

> **targetMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:205](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L205)

Null when no positive target is configured.

***

### percent

> **percent**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:207](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L207)

Unrounded percent of target using logged + excuse; null when no positive target.

***

### band

> **band**: `"green"` \| `"orange"` \| `"red"`

Defined in: [backend/src/models/mentee-review.model.ts:208](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L208)

***

### displayHours

> **displayHours**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:210](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L210)

One-decimal display value of logged hours.

***

### overageMinutes

> **overageMinutes**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:212](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L212)

Whole minutes above target (logged + excuse); 0 when at or below.

***

### pending

> **pending**: `boolean`

Defined in: [backend/src/models/mentee-review.model.ts:214](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L214)

True only for an unfinished current week that is not yet green.

***

### noShowCount

> **noShowCount**: `number`

Defined in: [backend/src/models/mentee-review.model.ts:215](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L215)

***

### hasActivity

> **hasActivity**: `boolean`

Defined in: [backend/src/models/mentee-review.model.ts:216](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L216)

***

### shifts

> **shifts**: [`ShiftEvidence`](ShiftEvidence.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:217](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L217)

***

### offShiftLogs

> **offShiftLogs**: [`OffShiftLogEvidence`](OffShiftLogEvidence.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:218](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L218)

***

### openSignIns

> **openSignIns**: [`OpenSignInEvidence`](OpenSignInEvidence.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:220](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L220)

Sign-ins this week with no sign-out; not counted toward minutes.
