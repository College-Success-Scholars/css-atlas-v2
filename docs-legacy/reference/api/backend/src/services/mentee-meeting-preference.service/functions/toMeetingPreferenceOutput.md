[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-meeting-preference.service](../README.md) / toMeetingPreferenceOutput

# Function: toMeetingPreferenceOutput()

> **toMeetingPreferenceOutput**(`row`): `object`

Defined in: [backend/src/services/mentee-meeting-preference.service.ts:43](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-meeting-preference.service.ts#L43)

## Parameters

### row

[`MeetingPreferenceRow`](../../../models/meeting-preference.model/interfaces/MeetingPreferenceRow.md)

## Returns

### weekday

> `readonly` **weekday**: `number` = `Schema.Number`

ISO weekday 1-7.

### meetingTime

> `readonly` **meetingTime**: `string` = `Schema.String`

Program-local 24-hour "HH:MM".
