[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / cleanedAndErroredScholar

# Variable: cleanedAndErroredScholar

> `const` **cleanedAndErroredScholar**: `Struct`\<\{ `cleaned`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `error`: `optional`\<`Literals`\<readonly \[`"DOUBLE_EXIT"`, `"DOUBLE_ENTER"`, `"EXIT_BEFORE_ENTER"`, `"EXIT_WITHOUT_ENTER"`, `"ENTRY_WITHOUT_SAME_DAY_EXIT"`\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; `errored`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `error`: `optional`\<`Literals`\<readonly \[`"DOUBLE_EXIT"`, `"DOUBLE_ENTER"`, `"EXIT_BEFORE_ENTER"`, `"EXIT_WITHOUT_ENTER"`, `"ENTRY_WITHOUT_SAME_DAY_EXIT"`\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; `scholarName`: `NullOr`\<`String`\>; \}\>

Defined in: [shared/contracts/session-logs.ts:62](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L62)

A scholar's cleaned and errored tickets.
