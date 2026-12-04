[**CSS Atlas API**](../../../README.md)

***

[CSS Atlas API](../../../README.md) / [shared/contract](../README.md) / Access

# Type Alias: Access

> **Access** = `"authenticated"` \| `"team_leader"` \| `"developer"` \| \{ `selfOrTeamLeader`: \`$\{"params" \| "query" \| "body"\}.$\{string\}\`; \}

Defined in: [shared/contract.ts:34](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contract.ts#L34)

Who may call an endpoint. Every endpoint requires a signed-in user.

- "authenticated" / "team_leader" / "developer": that role or above.
- `{ selfOrTeamLeader: "params.uid" }`: a team leader, or the scholar whose
  Scholar ID is at that path of the validated input. A missing value is
  allowed through; the handler decides what an absent ID means.
