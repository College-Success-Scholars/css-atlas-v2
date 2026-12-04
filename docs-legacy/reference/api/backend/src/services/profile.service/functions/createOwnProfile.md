[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/profile.service](../README.md) / createOwnProfile

# Function: createOwnProfile()

> **createOwnProfile**(`input`): `Promise`\<\{ \}\>

Defined in: [backend/src/services/profile.service.ts:28](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/profile.service.ts#L28)

Create the caller's scholar profile. A duplicate key means the row exists
but was not visible on the caller's earlier read (e.g. an embed failure).

## Parameters

### input

[`CreateScholarProfileInput`](../../user.service/type-aliases/CreateScholarProfileInput.md)

## Returns

`Promise`\<\{ \}\>
