[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/memo](../README.md) / fullAttendanceDetail

# Variable: fullAttendanceDetail

> `const` **fullAttendanceDetail**: `Struct`\<\{ `rightLabel`: `String`; `wahfCensus`: `Struct`\<\{ `onTime`: `Number`; `late`: `Number`; `missing`: `Number`; \}\>; `tabs`: `$Array`\<`Struct`\<\{ `id`: `Literals`\<readonly \[`"front-desk"`, `"study-sessions"`\]\>; `label`: `String`; `rows`: `$Array`\<`Struct`\<\{ `scholarId`: `optional`\<`NullOr`\<`String`\>\>; `isMentee`: `optional`\<`Boolean`\>; `scholarName`: `String`; `scholarYear`: `String`; `cohort`: `optional`\<`NullOr`\<`Number`\>\>; `completedMinutes`: `Number`; `excuseMinutes`: `Number`; `requiredMinutes`: `Number`; `completionPct`: `Number`; \}\>\>; \}\>\>; \}\>

Defined in: [shared/contracts/memo.ts:130](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/memo.ts#L130)

Attendance detail: minutes-based Front desk / Study session completion, plus overall WAHF counts.
