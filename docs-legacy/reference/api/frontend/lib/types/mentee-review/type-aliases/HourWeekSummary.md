[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/types/mentee-review](../README.md) / HourWeekSummary

# Type Alias: HourWeekSummary

> **HourWeekSummary** = [`HourWeekSummary`](../../../../../shared/contracts/mentees/type-aliases/HourWeekSummary.md) & `object`

Defined in: [frontend/lib/types/mentee-review.ts:18](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L18)

An hourly requirement as the API sends it, plus the tier `applyWeekTiers` derives.

## Type Declaration

### tier?

> `readonly` `optional` **tier?**: [`WeekTier`](WeekTier.md) \| `null`

Derived from this requirement's logged minutes by `applyWeekTiers`; not an API field.
