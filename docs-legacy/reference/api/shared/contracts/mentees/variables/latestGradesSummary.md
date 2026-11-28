[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/mentees](../README.md) / latestGradesSummary

# Variable: latestGradesSummary

> `const` **latestGradesSummary**: `Struct`\<\{ `status`: `Literals`\<readonly \[`"grades"`, `"empty"`, `"error"`\]\>; `submissionId`: `NullOr`\<`String`\>; `submittedAt`: `NullOr`\<`String`\>; `entries`: `$Array`\<`Struct`\<\{ `submissionId`: `optional`\<`String`\>; `submittedAt`: `optional`\<`String`\>; `course`: `String`; `assessment`: `String`; `rawGrade`: `String`; `percent`: `NullOr`\<`Number`\>; `band`: `NullOr`\<`Literals`\<readonly \[`"green"`, `"neutral"`, `"orange"`, `"red"`\]\>\>; `comparison`: `NullOr`\<`Struct`\<\{ `direction`: `Literals`\<readonly \[`"up"`, `"down"`, `"equal"`\]\>; `priorPercent`: `Number`; `priorAssessment`: `NullOr`\<`String`\>; \}\>\>; `firstGrade`: `Boolean`; \}\>\>; \}\>

Defined in: [shared/contracts/mentees.ts:190](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/mentees.ts#L190)
