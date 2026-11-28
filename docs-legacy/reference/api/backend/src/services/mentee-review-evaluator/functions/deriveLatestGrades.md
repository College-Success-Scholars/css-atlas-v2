[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / deriveLatestGrades

# Function: deriveLatestGrades()

> **deriveLatestGrades**(`evidence`, `asOf`): [`LatestGradesSummary`](../../../models/mentee-review.model/interfaces/LatestGradesSummary.md)

Defined in: [backend/src/services/mentee-review-evaluator.ts:470](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L470)

All grades submitted this and last Eastern Monday–Sunday calendar week,
capped at asOf, independent of the selected/campus week (including break).
Earlier history remains available for same-course comparisons. Display is
newest submission first, preserving observed entry order and repeated grades.

## Parameters

### evidence

[`GradesEvidenceInput`](../../../models/mentee-review.model/interfaces/GradesEvidenceInput.md)

### asOf

`Date`

## Returns

[`LatestGradesSummary`](../../../models/mentee-review.model/interfaces/LatestGradesSummary.md)
