[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/user.service](../README.md) / updateRosterByUid

# Function: updateRosterByUid()

> **updateRosterByUid**(`uid`, `patch`): `Promise`\<\{ `id`: `number`; `uid`: `string`; `created_at`: `string`; `first_name`: `string`; `last_name`: `string`; `phone_number`: `string`; `email`: `string`; `cohort`: `number`; `status`: `string`; `app_role`: `string`; `program_role`: `string`; `fd_required`: `number`; `ss_required`: `number`; `mentee_count`: `number`; `majors`: readonly `string`[]; `minors`: readonly `string`[]; `mentee_uids`: readonly `string`[]; `teams`: readonly `string`[]; `invite_accepted_at`: `string`; `invite_sent_at`: `string`; \}\>

Defined in: [backend/src/services/user.service.ts:439](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/user.service.ts#L439)

## Parameters

### uid

`string`

### patch

[`RosterPatch`](../../../../../shared/contracts/dev/type-aliases/RosterPatch.md)

## Returns

`Promise`\<\{ `id`: `number`; `uid`: `string`; `created_at`: `string`; `first_name`: `string`; `last_name`: `string`; `phone_number`: `string`; `email`: `string`; `cohort`: `number`; `status`: `string`; `app_role`: `string`; `program_role`: `string`; `fd_required`: `number`; `ss_required`: `number`; `mentee_count`: `number`; `majors`: readonly `string`[]; `minors`: readonly `string`[]; `mentee_uids`: readonly `string`[]; `teams`: readonly `string`[]; `invite_accepted_at`: `string`; `invite_sent_at`: `string`; \}\>
