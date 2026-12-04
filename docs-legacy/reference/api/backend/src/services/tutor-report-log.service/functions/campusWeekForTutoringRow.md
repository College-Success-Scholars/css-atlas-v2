[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/tutor-report-log.service](../README.md) / campusWeekForTutoringRow

# Function: campusWeekForTutoringRow()

> **campusWeekForTutoringRow**(`row`): `number`

Defined in: [backend/src/services/tutor-report-log.service.ts:86](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/tutor-report-log.service.ts#L86)

Prefer session `date` (YYYY-MM-DD); fall back to a valid ISO `start_time`.
Same rule as frontend `campusWeekForTutoringRow` on the mentee page.

## Parameters

### row

`Pick`\<[`TutorReportLogRow`](../../../../../shared/contracts/tutor-reports/type-aliases/TutorReportLogRow.md), `"date"` \| `"start_time"`\>

## Returns

`number`
