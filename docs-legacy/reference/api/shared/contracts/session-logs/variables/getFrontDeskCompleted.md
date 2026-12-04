[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/session-logs](../README.md) / getFrontDeskCompleted

# Variable: getFrontDeskCompleted

> `const` **getFrontDeskCompleted**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `startDate`: `optional`\<`NullOr`\<`String`\>\>; `endDate`: `optional`\<`NullOr`\<`String`\>\>; `scholarUids`: `optional`\<`$Array`\<`String`\>\>; `sessionType`: `optional`\<`String`\>; \}\>, `$Array`\<`Struct`\<\{ `scholarId`: `String`; `scholarName`: `NullOr`\<`String`\>; `entryTicket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `exitTicket`: `StructWithRest`\<`Struct`\<\{ `id`: `String`; `created_at`: `String`; `scholar_uid`: `NullOr`\<`String`\>; `scholar_name`: `optional`\<`NullOr`\<`String`\>\>; `action_type`: `NullOr`\<`String`\>; `session_type`: `optional`\<`NullOr`\<`String`\>\>; \}\>, readonly \[`$Record`\<`String`, `Unknown`\>\]\>; `entryAt`: `String`; `exitAt`: `String`; `durationMs`: `Number`; `sessionType`: `optional`\<`NullOr`\<`String`\>\>; \}\>\>\>

Defined in: [shared/contracts/session-logs.ts:143](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/session-logs.ts#L143)
