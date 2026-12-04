[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [frontend/components/mentee-monitoring/utils](../README.md) / wahfGradeEntries

# Function: wahfGradeEntries()

> **wahfGradeEntries**(`submission`): `object`[]

Defined in: [frontend/components/mentee-monitoring/utils.ts:40](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/frontend/components/mentee-monitoring/utils.ts#L40)

## Parameters

### submission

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

`object`[]
