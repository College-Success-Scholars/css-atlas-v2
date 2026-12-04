[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/form-logs](../README.md) / getTeamLeaderStats

# Variable: getTeamLeaderStats

> `const` **getTeamLeaderStats**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; \}\>, `$Array`\<`Struct`\<\{ `scholarId`: `String`; `name`: `String`; `programRole`: `NullOr`\<`String`\>; `mcfCompleted`: `Number`; `mcfRequired`: `Number`; `mcfLate`: `Boolean`; `mcfPct`: `Number`; `mcfLatestAt`: `String`; `wahfCompleted`: `Number`; `wahfRequired`: `Number`; `wahfLate`: `Boolean`; `wahfPct`: `Number`; `wahfLatestAt`: `String`; `wplCompleted`: `Number`; `wplRequired`: `Number`; `wplLate`: `Boolean`; `wplPct`: `Number`; `wplLatestAt`: `String`; \}\>\>\>

Defined in: [shared/contracts/form-logs.ts:210](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/form-logs.ts#L210)

Per team leader, MCF/WAHF/WPL completion and lateness for a campus week.
