[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/memo](../README.md) / scholarFollowUpRow

# Variable: scholarFollowUpRow

> `const` **scholarFollowUpRow**: `Struct`\<\{ `scholarId`: `optional`\<`NullOr`\<`String`\>\>; `isMentee`: `optional`\<`Boolean`\>; `scholarName`: `String`; `scholarYear`: `String`; `cohort`: `optional`\<`NullOr`\<`Number`\>\>; `teamLeader`: `String`; `flags`: `$Array`\<`String`\>; `issues`: `$Array`\<`Union`\<readonly \[`Struct`\<\{ `kind`: `Literals`\<readonly \[`"front-desk"`, `"study-session"`\]\>; `glance`: `String`; `pct`: `Number`; `requiredMinutes`: `NullOr`\<`Number`\>; `insideMinutes`: `Number`; `outsideMinutes`: `Number`; \}\>, `Struct`\<\{ `kind`: `Literal`\<`"grade"`\>; `glance`: `String`; `pct`: `Number`; \}\>, `Struct`\<\{ `kind`: `Literal`\<`"wahf"`\>; `glance`: `String`; `status`: `Literals`\<readonly \[`"late"`, `"missing"`\]\>; `submittedAtLabel`: `NullOr`\<`String`\>; \}\>\]\>\>; `frontDeskPct`: `Number`; `studySessionPct`: `Number`; `fdRequired`: `NullOr`\<`Number`\>; `ssRequired`: `NullOr`\<`Number`\>; \}\>

Defined in: [shared/contracts/memo.ts:73](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/memo.ts#L73)

One Scholar follow-up row. Healthy hours are omitted from `issues`.
