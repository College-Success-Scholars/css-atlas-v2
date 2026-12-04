[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [frontend/lib/auth](../README.md) / canAccessWeeklyMemo

# Function: canAccessWeeklyMemo()

> **canAccessWeeklyMemo**(`profile`): `boolean`

Defined in: [frontend/lib/auth.ts:69](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/auth.ts#L69)

Weekly memo and other team-leader dashboards require team_leader or higher
(developer included). Public `/traffic` kiosk check-in is ungated (anyone
may use it without signing in).

Coordinator is not on the shared APP_ROLE_ORDER ladder yet, so it does not
pass team_leader gates here.

## Parameters

### profile

`ProfileRoleFields`

## Returns

`boolean`
