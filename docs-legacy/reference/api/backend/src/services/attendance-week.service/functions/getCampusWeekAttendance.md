[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/attendance-week.service](../README.md) / getCampusWeekAttendance

# Function: getCampusWeekAttendance()

> **getCampusWeekAttendance**(`weekNum`): `Promise`\<[`CampusWeekAttendance`](../../../models/attendance-week.model/interfaces/CampusWeekAttendance.md)\>

Defined in: [backend/src/services/attendance-week.service.ts:256](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/attendance-week.service.ts#L256)

Minutes from cleaned tickets + excuses for both duty kinds, one campus week.
Callers look up missing UIDs as zeros (empty tickets / no excuse).

## Parameters

### weekNum

`number`

## Returns

`Promise`\<[`CampusWeekAttendance`](../../../models/attendance-week.model/interfaces/CampusWeekAttendance.md)\>
