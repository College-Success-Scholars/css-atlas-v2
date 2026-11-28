[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo.service](../README.md) / getWeeklyMemo

# Function: getWeeklyMemo()

> **getWeeklyMemo**(`requested`, `asOf`): `Promise`\<\{ `yearNotStarted`: `false`; `weekNumber`: `number`; `weekStartLabel`: `string`; `weekEndLabel`: `string`; `navigation`: \{ `availableWeeks`: readonly `number`[]; `prevWeek`: `number`; `nextWeek`: `number`; `currentCampusWeek`: `number`; \}; `kpis`: readonly `object`[]; `teamLeaderRows`: readonly `object`[]; `scholarRows`: readonly `object`[]; `tutoringLog`: \{ `badgeText`: `string`; `rightLabel`: `string`; `tabs`: readonly `object`[]; \}; `recognitionBoard`: \{ `badgeText`: `string`; `rightLabel`: `string`; `bands`: readonly `object`[]; \}; `fullAttendanceDetail`: \{ `rightLabel`: `string`; `wahfCensus`: \{ `onTime`: `number`; `late`: `number`; `missing`: `number`; \}; `tabs`: readonly `object`[]; \}; \} \| \{ `yearNotStarted`: `true`; \}\>

Defined in: [backend/src/services/weekly-memo.service.ts:39](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo.service.ts#L39)

The finished Weekly Memo for a campus week (the current one when omitted).

## Parameters

### requested

`number`

### asOf

`Date`

## Returns

`Promise`\<\{ `yearNotStarted`: `false`; `weekNumber`: `number`; `weekStartLabel`: `string`; `weekEndLabel`: `string`; `navigation`: \{ `availableWeeks`: readonly `number`[]; `prevWeek`: `number`; `nextWeek`: `number`; `currentCampusWeek`: `number`; \}; `kpis`: readonly `object`[]; `teamLeaderRows`: readonly `object`[]; `scholarRows`: readonly `object`[]; `tutoringLog`: \{ `badgeText`: `string`; `rightLabel`: `string`; `tabs`: readonly `object`[]; \}; `recognitionBoard`: \{ `badgeText`: `string`; `rightLabel`: `string`; `bands`: readonly `object`[]; \}; `fullAttendanceDetail`: \{ `rightLabel`: `string`; `wahfCensus`: \{ `onTime`: `number`; `late`: `number`; `missing`: `number`; \}; `tabs`: readonly `object`[]; \}; \} \| \{ `yearNotStarted`: `true`; \}\>
