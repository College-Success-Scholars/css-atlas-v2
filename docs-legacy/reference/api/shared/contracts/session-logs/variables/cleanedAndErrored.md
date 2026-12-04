[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / cleanedAndErrored

# Variable: cleanedAndErrored

> `const` **cleanedAndErrored**: `Struct`\<\{ `byScholarUid`: `$Record`\<`String`, `Struct`\<\{ `cleaned`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: ...; `created_at`: ...; `scholar_uid`: ...; `scholar_name`: ...; `action_type`: ...; `session_type`: ...; \}\>, readonly \[`$Record`\<..., ...\>\]\>; `error`: `optional`\<`Literals`\<readonly \[..., ..., ..., ..., ...\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; `errored`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: ...; `created_at`: ...; `scholar_uid`: ...; `scholar_name`: ...; `action_type`: ...; `session_type`: ...; \}\>, readonly \[`$Record`\<..., ...\>\]\>; `error`: `optional`\<`Literals`\<readonly \[..., ..., ..., ..., ...\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; `scholarName`: `NullOr`\<`String`\>; \}\>\>; `allCleaned`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `error`: `optional`\<`Literals`\<readonly \[`"DOUBLE_EXIT"`, `"DOUBLE_ENTER"`, `"EXIT_BEFORE_ENTER"`, `"EXIT_WITHOUT_ENTER"`, `"ENTRY_WITHOUT_SAME_DAY_EXIT"`\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; `allErrored`: `$Array`\<`Struct`\<\{ `ticket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `error`: `optional`\<`Literals`\<readonly \[`"DOUBLE_EXIT"`, `"DOUBLE_ENTER"`, `"EXIT_BEFORE_ENTER"`, `"EXIT_WITHOUT_ENTER"`, `"ENTRY_WITHOUT_SAME_DAY_EXIT"`\]\>\>; `pairedEntryAt`: `optional`\<`String`\>; \}\>\>; \}\>

Defined in: [shared/contracts/session-logs.ts:70](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L70)

`byScholarUid` is a record keyed by Scholar ID.
