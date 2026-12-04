[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / sessionLogRow

# Variable: sessionLogRow

> `const` **sessionLogRow**: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>

Defined in: [shared/contracts/session-logs.ts:32](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L32)

One check-in/out log entry. Extra columns (rep_name, submitted_by_email, ...) pass through.
