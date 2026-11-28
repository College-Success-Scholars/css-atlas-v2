[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/attendance-week.service](../README.md) / attendanceRowsForUids

# Function: attendanceRowsForUids()

> **attendanceRowsForUids**(`weekNum`, `uids`, `fdByUid`, `ssByUid`): `object`[]

Defined in: [backend/src/services/attendance-week.service.ts:229](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/attendance-week.service.ts#L229)

One FD and one SS row per UID, zeros when there are no tickets or excuse.

## Parameters

### weekNum

`number`

### uids

`string`[]

### fdByUid

`Map`\<`string`, [`CampusWeekAttendanceTotals`](../../../models/attendance-week.model/interfaces/CampusWeekAttendanceTotals.md)\>

### ssByUid

`Map`\<`string`, [`CampusWeekAttendanceTotals`](../../../models/attendance-week.model/interfaces/CampusWeekAttendanceTotals.md)\>

## Returns

`object`[]
