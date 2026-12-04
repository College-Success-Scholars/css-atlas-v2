[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / getFreshmanGrades

# Variable: getFreshmanGrades

> `const` **getFreshmanGrades**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `throughWeek`: `Number`; `scoredWeeks`: `NullOr`\<`Struct`\<\{ `fromWeek`: `Number`; `throughWeek`: `Number`; \}\>\>; `weights`: `Struct`\<\{ `fd`: `Number`; `ss`: `Number`; `wahf`: `Number`; `outOfApp`: `Number`; \}\>; `scholars`: `$Array`\<`Struct`\<\{ `scholarId`: `String`; `scholarName`: `String`; `mentor`: `String`; `cohort`: `Number`; `fdPct`: `NullOr`\<`Number`\>; `ssPct`: `NullOr`\<`Number`\>; `wahfPct`: `NullOr`\<`Number`\>; `weeks`: `$Array`\<`Struct`\<\{ `weekNum`: `Number`; `fd`: `Struct`\<\{ `loggedMinutes`: ...; `excuseMinutes`: ...; `effectiveMinutes`: ...; `requiredMinutes`: ...; `rawPct`: ...; `cappedPct`: ...; \}\>; `ss`: `Struct`\<\{ `loggedMinutes`: ...; `excuseMinutes`: ...; `effectiveMinutes`: ...; `requiredMinutes`: ...; `rawPct`: ...; `cappedPct`: ...; \}\>; `wahfStatus`: `Literals`\<readonly \[..., ..., ...\]\>; `wahfPct`: `Number`; \}\>\>; \}\>\>; \}\>\>

Defined in: [shared/contracts/dev.ts:152](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L152)

Enrolled freshmen and sophomores who owe hours, with capped weekly FD/SS/WAHF averages.
