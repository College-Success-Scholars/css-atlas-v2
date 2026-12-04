[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / processedTicket

# Variable: processedTicket

> `const` **processedTicket**: `Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `error`: `optional`\<`Literals`\<readonly \[`"DOUBLE_EXIT"`, `"DOUBLE_ENTER"`, `"EXIT_BEFORE_ENTER"`, `"EXIT_WITHOUT_ENTER"`, `"ENTRY_WITHOUT_SAME_DAY_EXIT"`\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>

Defined in: [shared/contracts/session-logs.ts:54](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L54)
