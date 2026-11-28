[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/tutor-report-log.service](../README.md) / getTutorReportWeekRowsForWeekRange

# Function: getTutorReportWeekRowsForWeekRange()

> **getTutorReportWeekRowsForWeekRange**(`fromWeek`, `throughWeek`): `Promise`\<`object`[]\>

Defined in: [backend/src/services/tutor-report-log.service.ts:179](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/tutor-report-log.service.ts#L179)

Tutor week rows for an inclusive campus-week span (one date-bounded query).
Rows outside `fromWeek`…`throughWeek` are dropped after fetch.

## Parameters

### fromWeek

`number`

### throughWeek

`number`

## Returns

`Promise`\<`object`[]\>
