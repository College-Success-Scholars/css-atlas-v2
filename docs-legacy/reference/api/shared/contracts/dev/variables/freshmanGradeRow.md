[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / freshmanGradeRow

# Variable: freshmanGradeRow

> `const` **freshmanGradeRow**: `Struct`\<\{ `scholarId`: `String`; `scholarName`: `String`; `mentor`: `String`; `cohort`: `Number`; `fdPct`: `NullOr`\<`Number`\>; `ssPct`: `NullOr`\<`Number`\>; `wahfPct`: `NullOr`\<`Number`\>; `weeks`: `$Array`\<`Struct`\<\{ `weekNum`: `Number`; `fd`: `Struct`\<\{ `loggedMinutes`: `Number`; `excuseMinutes`: `Number`; `effectiveMinutes`: `Number`; `requiredMinutes`: `NullOr`\<`Number`\>; `rawPct`: `NullOr`\<`Number`\>; `cappedPct`: `NullOr`\<`Number`\>; \}\>; `ss`: `Struct`\<\{ `loggedMinutes`: `Number`; `excuseMinutes`: `Number`; `effectiveMinutes`: `Number`; `requiredMinutes`: `NullOr`\<`Number`\>; `rawPct`: `NullOr`\<`Number`\>; `cappedPct`: `NullOr`\<`Number`\>; \}\>; `wahfStatus`: `Literals`\<readonly \[`"on-time"`, `"late"`, `"missing"`\]\>; `wahfPct`: `Number`; \}\>\>; \}\>

Defined in: [shared/contracts/dev.ts:123](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L123)
