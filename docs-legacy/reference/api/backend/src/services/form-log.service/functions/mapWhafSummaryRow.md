[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/form-log.service](../README.md) / mapWhafSummaryRow

# Function: mapWhafSummaryRow()

> **mapWhafSummaryRow**(`row`): `object`

Defined in: [backend/src/services/form-log.service.ts:389](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/form-log.service.ts#L389)

Scholar home: WAHF id + timestamp only — no grades or team-leader form payloads.

## Parameters

### row

#### id

`string` = `Schema.String`

#### created_at

`string` = `Schema.String`

#### scholar_uid

`string` = `...`

#### scholar_name

`string` = `...`

#### team_leader_contact

`string` = `...`

#### tl_meeting_in_person

`string` = `...`

#### course_changes

`string` = `...`

#### assignment_grades

\{\[`key`: `string`\]: `object`; \} = `...`

e.g. { "CMSC420": { "Exam": "90%" }, "ECON200": { "Exam": "95%" } }

#### missed_classes

`string` = `...`

#### missed_assignments

`string` = `...`

#### submitted_by_email

`string` = `...`

#### course_change_details

`string` = `...`

## Returns

`object`

### id

> `readonly` **id**: `string` = `Schema.String`

### formType

> `readonly` **formType**: `"WAHF"` \| `"WPL"` \| `"MCF"` = `activityFormType`

### submittedAt

> `readonly` **submittedAt**: `string`

### assignment\_grades?

> `readonly` `optional` **assignment\_grades?**: `unknown`

### course\_changes?

> `readonly` `optional` **course\_changes?**: `string`

### missed\_classes?

> `readonly` `optional` **missed\_classes?**: `string`

### missed\_assignments?

> `readonly` `optional` **missed\_assignments?**: `string`

### course\_change\_details?

> `readonly` `optional` **course\_change\_details?**: `string`

### hours\_worked?

> `readonly` `optional` **hours\_worked?**: `number`

### projects?

> `readonly` `optional` **projects?**: `unknown`

### met\_with\_all?

> `readonly` `optional` **met\_with\_all?**: `string`

### explanation?

> `readonly` `optional` **explanation?**: `string`

### mentee\_name?

> `readonly` `optional` **mentee\_name?**: `string`

### meeting\_date?

> `readonly` `optional` **meeting\_date?**: `string`

### meeting\_time?

> `readonly` `optional` **meeting\_time?**: `string`

### met\_in\_person?

> `readonly` `optional` **met\_in\_person?**: `string`

### tasks\_completed?

> `readonly` `optional` **tasks\_completed?**: `string`

### meeting\_notes?

> `readonly` `optional` **meeting\_notes?**: `string`

### needs\_tutor?

> `readonly` `optional` **needs\_tutor?**: `string`
