[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / freshmanGradesReport

# Variable: freshmanGradesReport

> `const` **freshmanGradesReport**: `Struct`\<\{ `throughWeek`: `Number`; `scoredWeeks`: `NullOr`\<`Struct`\<\{ `fromWeek`: `Number`; `throughWeek`: `Number`; \}\>\>; `weights`: `Struct`\<\{ `fd`: `Number`; `ss`: `Number`; `wahf`: `Number`; `outOfApp`: `Number`; \}\>; `scholars`: `$Array`\<`Struct`\<\{ `scholarId`: `String`; `scholarName`: `String`; `mentor`: `String`; `cohort`: `Number`; `fdPct`: `NullOr`\<`Number`\>; `ssPct`: `NullOr`\<`Number`\>; `wahfPct`: `NullOr`\<`Number`\>; `weeks`: `$Array`\<`Struct`\<\{ `weekNum`: `Number`; `fd`: `Struct`\<\{ `loggedMinutes`: `Number`; `excuseMinutes`: `Number`; `effectiveMinutes`: `Number`; `requiredMinutes`: `NullOr`\<...\>; `rawPct`: `NullOr`\<...\>; `cappedPct`: `NullOr`\<...\>; \}\>; `ss`: `Struct`\<\{ `loggedMinutes`: `Number`; `excuseMinutes`: `Number`; `effectiveMinutes`: `Number`; `requiredMinutes`: `NullOr`\<...\>; `rawPct`: `NullOr`\<...\>; `cappedPct`: `NullOr`\<...\>; \}\>; `wahfStatus`: `Literals`\<readonly \[`"on-time"`, `"late"`, `"missing"`\]\>; `wahfPct`: `Number`; \}\>\>; \}\>\>; \}\>

Defined in: [shared/contracts/dev.ts:135](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L135)
