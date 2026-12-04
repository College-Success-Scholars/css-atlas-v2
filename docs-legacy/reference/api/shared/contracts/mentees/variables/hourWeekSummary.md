[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/mentees](../README.md) / hourWeekSummary

# Variable: hourWeekSummary

> `const` **hourWeekSummary**: `Struct`\<\{ `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `assignmentAvailable`: `Boolean`; `loggedMinutes`: `Number`; `excuseMinutes`: `Number`; `excuseDescription`: `NullOr`\<`String`\>; `targetMinutes`: `NullOr`\<`Number`\>; `percent`: `NullOr`\<`Number`\>; `band`: `NullOr`\<`Literals`\<readonly \[`"green"`, `"orange"`, `"red"`\]\>\>; `displayHours`: `Number`; `overageMinutes`: `Number`; `pending`: `Boolean`; `noShowCount`: `Number`; `hasActivity`: `Boolean`; `shifts`: `$Array`\<`Struct`\<\{ `sourceId`: `String`; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `date`: `String`; `scheduledStart`: `String`; `scheduledEnd`: `String`; `scheduledMinutes`: `Number`; `loggedStart`: `NullOr`\<`String`\>; `loggedEnd`: `NullOr`\<`String`\>; `overlapMinutes`: `Number`; `status`: `Literals`\<readonly \[`"attended"`, `"short"`, `"no_show"`, `"active"`, `"upcoming"`, `"unconfirmed"`\]\>; \}\>\>; `offShiftLogs`: `$Array`\<`Struct`\<\{ `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `start`: `String`; `end`: `String`; `minutes`: `Number`; `sourceIds`: `$Array`\<`String`\>; \}\>\>; `openSignIns`: `optional`\<`$Array`\<`Struct`\<\{ `sourceId`: `String`; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `start`: `String`; \}\>\>\>; \}\>

Defined in: [shared/contracts/mentees.ts:108](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/mentees.ts#L108)
