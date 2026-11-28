[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / evaluateTutoring

# Function: evaluateTutoring()

> **evaluateTutoring**(`evidence`): `object`

Defined in: [backend/src/services/mentee-review-evaluator.ts:392](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L392)

## Parameters

### evidence

[`TutoringEvidenceInput`](../../../models/mentee-review.model/interfaces/TutoringEvidenceInput.md)

## Returns

`object`

### status

> `readonly` **status**: `"unknown"` \| `"recorded"` \| `"none"` = `tutoringStatus`

### recordedAttendance

> `readonly` **recordedAttendance**: `boolean` = `Schema.Boolean`

### reports

> `readonly` **reports**: readonly `object`[]
