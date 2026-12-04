[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-meeting-preference.service](../README.md) / saveMeetingPreference

# Function: saveMeetingPreference()

> **saveMeetingPreference**(`params`): `Promise`\<[`SaveMeetingPreferenceResult`](../type-aliases/SaveMeetingPreferenceResult.md)\>

Defined in: [backend/src/services/mentee-meeting-preference.service.ts:87](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-meeting-preference.service.ts#L87)

Atomically upsert the caller's own preference for one active pair. `mentorId`
is the authenticated profile id; both fields are written together.

## Parameters

### params

#### mentorId

`string`

#### menteeUid

`string`

#### weekday

`number`

#### meetingTime

`string`

## Returns

`Promise`\<[`SaveMeetingPreferenceResult`](../type-aliases/SaveMeetingPreferenceResult.md)\>
