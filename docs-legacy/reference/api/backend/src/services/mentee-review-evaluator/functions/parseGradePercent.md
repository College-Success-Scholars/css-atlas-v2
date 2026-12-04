[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-review-evaluator](../README.md) / parseGradePercent

# Function: parseGradePercent()

> **parseGradePercent**(`raw`): `number`

Defined in: [backend/src/services/mentee-review-evaluator.ts:436](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-review-evaluator.ts#L436)

Parse an unambiguous numeric percent. Accepts "90%" or a bare 0–100 number;
rejects letters, fractions (e.g. "9/10"), ranges, and out-of-range values.

## Parameters

### raw

`string`

## Returns

`number`
