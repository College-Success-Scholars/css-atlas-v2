[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/dev](../README.md) / getRoster

# Variable: getRoster

> `const` **getRoster**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ `uid`: `Trim`; \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `id`: `Number`; `uid`: `String`; `created_at`: `String`; `first_name`: `NullOr`\<`String`\>; `last_name`: `NullOr`\<`String`\>; `phone_number`: `NullOr`\<`String`\>; `email`: `NullOr`\<`String`\>; `cohort`: `NullOr`\<`Number`\>; `status`: `NullOr`\<`String`\>; `app_role`: `NullOr`\<`String`\>; `program_role`: `NullOr`\<`String`\>; `fd_required`: `NullOr`\<`Number`\>; `ss_required`: `NullOr`\<`Number`\>; `mentee_count`: `NullOr`\<`Number`\>; `majors`: `NullOr`\<`$Array`\<`String`\>\>; `minors`: `NullOr`\<`$Array`\<`String`\>\>; `mentee_uids`: `NullOr`\<`$Array`\<`String`\>\>; `teams`: `NullOr`\<`$Array`\<`String`\>\>; `invite_accepted_at`: `NullOr`\<`String`\>; `invite_sent_at`: `NullOr`\<`String`\>; \}\>\>

Defined in: [shared/contracts/dev.ts:319](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/dev.ts#L319)

One roster row by Scholar ID, with the profile's app role overlaid.
