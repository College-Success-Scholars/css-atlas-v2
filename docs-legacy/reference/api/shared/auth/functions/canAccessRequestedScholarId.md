[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/auth](../README.md) / canAccessRequestedScholarId

# Function: canAccessRequestedScholarId()

> **canAccessRequestedScholarId**(`profile`, `requestedId`): `boolean`

Defined in: [shared/auth.ts:151](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/auth.ts#L151)

True when the profile is team_leader+ or the requested roster uid is their own
`student_id`. Used by uid-scoped form-log (and similar) gates.

## Parameters

### profile

`ScholarAccessProfile`

### requestedId

`string`

## Returns

`boolean`
