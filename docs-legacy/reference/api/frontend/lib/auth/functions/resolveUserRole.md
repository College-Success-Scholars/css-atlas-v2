[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/auth](../README.md) / resolveUserRole

# Function: resolveUserRole()

> **resolveUserRole**(`profile`): [`UserRole`](../type-aliases/UserRole.md)

Defined in: [frontend/lib/auth.ts:88](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/auth.ts#L88)

Maps merged profile fields to the UI role used for nav and dashboard variants.
Scholars have app_role null and program_role "scholar".
Check developer, then team_leader so higher rungs do not collapse into the
team-leader home. Coordinator is omitted until APP_ROLE_ORDER includes it.

## Parameters

### profile

`ProfileRoleFields`

## Returns

[`UserRole`](../type-aliases/UserRole.md)
