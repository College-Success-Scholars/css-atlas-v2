[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-attendance.adapter](../README.md) / AttendanceEvidence

# Interface: AttendanceEvidence

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:61](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L61)

## Properties

### shifts

> **shifts**: [`ScheduledShiftInput`](../../../models/mentee-review.model/interfaces/ScheduledShiftInput.md)[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:62](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L62)

***

### logs

> **logs**: [`LoggedIntervalInput`](../../../models/mentee-review.model/interfaces/LoggedIntervalInput.md)[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:63](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L63)

***

### openSignIns

> **openSignIns**: [`OpenSignInEvidence`](../../../models/mentee-review.model/interfaces/OpenSignInEvidence.md)[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:65](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L65)

Sign-ins with no matching sign-out; displayed, never counted as minutes.

***

### nonTerminalDates

> **nonTerminalDates**: `string`[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:67](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L67)

Program-local dates (YYYY-MM-DD) with open or unmatched evidence.

***

### excuses

> **excuses**: [`ExcuseEvidence`](ExcuseEvidence.md)[]

Defined in: [backend/src/services/mentee-review-attendance.adapter.ts:69](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-attendance.adapter.ts#L69)

All scholar_week_excuses for this scholar (any campus week).
