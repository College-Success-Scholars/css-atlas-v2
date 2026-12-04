[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-mcf-prefill.service](../README.md) / getMenteeMcfPrefill

# Function: getMenteeMcfPrefill()

> **getMenteeMcfPrefill**(`params`): `Promise`\<[`McfPrefillResult`](../type-aliases/McfPrefillResult.md)\>

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:121](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L121)

Fresh, authorized prefill for the CURRENT week at activation time. Recomputes
from newly read evidence so a week rollover between page load and click uses
the week that is current now. Unknown required evidence blocks the prefill.

## Parameters

### params

#### mentorId

`string`

#### mentorFullName

`string`

#### mentorUid

`string`

#### menteeUid

`string`

#### asOf?

`Date`

## Returns

`Promise`\<[`McfPrefillResult`](../type-aliases/McfPrefillResult.md)\>
