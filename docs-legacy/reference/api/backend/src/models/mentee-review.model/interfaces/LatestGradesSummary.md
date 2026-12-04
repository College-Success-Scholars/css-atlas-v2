[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/models/mentee-review.model](../README.md) / LatestGradesSummary

# Interface: LatestGradesSummary

Defined in: [backend/src/models/mentee-review.model.ts:257](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L257)

## Properties

### status

> **status**: `"grades"` \| `"empty"` \| `"error"`

Defined in: [backend/src/models/mentee-review.model.ts:258](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L258)

***

### submissionId

> **submissionId**: `string`

Defined in: [backend/src/models/mentee-review.model.ts:260](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L260)

Latest submission within the recent window, including one with no grades.

***

### submittedAt

> **submittedAt**: `Date`

Defined in: [backend/src/models/mentee-review.model.ts:261](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L261)

***

### entries

> **entries**: [`LatestGradeEntry`](LatestGradeEntry.md)[]

Defined in: [backend/src/models/mentee-review.model.ts:263](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/models/mentee-review.model.ts#L263)

All recent entries, newest submission first and observed order within each.
