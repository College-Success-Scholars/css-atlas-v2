[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/lib/types/mentee-review](../README.md) / MenteeReview

# Type Alias: MenteeReview

> **MenteeReview** = `Omit`\<[`MenteeReview`](../../../../../shared/contracts/mentees/type-aliases/MenteeReview.md), `"semesterGrid"` \| `"selectedWeekReview"`\> & `object`

Defined in: [frontend/lib/types/mentee-review.ts:28](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/lib/types/mentee-review.ts#L28)

The loaded review, once `applyWeekTiers` has decorated its weeks. A raw API review fits it too.

## Type Declaration

### semesterGrid

> `readonly` **semesterGrid**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<`ReadonlyArray`\<[`WeekReviewSummary`](WeekReviewSummary.md)\>\>

### selectedWeekReview

> `readonly` **selectedWeekReview**: [`SectionResult`](../../../../../shared/contracts/mentees/type-aliases/SectionResult.md)\<[`WeekReviewSummary`](WeekReviewSummary.md) \| `null`\>
