[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/auth](../README.md) / canAccessCoordinatorView

# Function: canAccessCoordinatorView()

> **canAccessCoordinatorView**(`profile`): `boolean`

Defined in: [frontend/lib/auth.ts:78](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/auth.ts#L78)

Coordinator View and freshman grades require a rung above team_leader.
Shared MinAppRole has no coordinator yet, so this is developer-only until
the ladder lands.

## Parameters

### profile

`ProfileRoleFields`

## Returns

`boolean`
