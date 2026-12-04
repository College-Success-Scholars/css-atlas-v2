[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / scholarWithCompletedSession

# Variable: scholarWithCompletedSession

> `const` **scholarWithCompletedSession**: `Struct`\<\{ `scholarId`: `String`; `scholarName`: `NullOr`\<`String`\>; `entryTicket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `exitTicket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `entryAt`: `String`; `exitAt`: `String`; `durationMs`: `Number`; `sessionType`: `optional`\<`NullOr`\<`String`\>\>; \}\>

Defined in: [shared/contracts/session-logs.ts:87](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L87)
