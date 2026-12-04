[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/form-logs](../README.md) / getRecentSubmissions

# Variable: getRecentSubmissions

> `const` **getRecentSubmissions**: [`Endpoint`](../../../contract/interfaces/Endpoint.md)\<`Struct`\<\{ \}\>, `Struct`\<\{ \}\>, `Struct`\<\{ `scholarId`: `optional`\<`Trim`\>; \}\>, `$Array`\<`Struct`\<\{ `id`: `String`; `formType`: `Literals`\<readonly \[`"WAHF"`, `"WPL"`, `"MCF"`\]\>; `submittedAt`: `NullOr`\<`String`\>; `assignment_grades`: `optional`\<`Unknown`\>; `course_changes`: `optional`\<`NullOr`\<`String`\>\>; `missed_classes`: `optional`\<`NullOr`\<`String`\>\>; `missed_assignments`: `optional`\<`NullOr`\<`String`\>\>; `course_change_details`: `optional`\<`NullOr`\<`String`\>\>; `hours_worked`: `optional`\<`NullOr`\<`Number`\>\>; `projects`: `optional`\<`Unknown`\>; `met_with_all`: `optional`\<`NullOr`\<`String`\>\>; `explanation`: `optional`\<`NullOr`\<`String`\>\>; `mentee_name`: `optional`\<`NullOr`\<`String`\>\>; `meeting_date`: `optional`\<`NullOr`\<`String`\>\>; `meeting_time`: `optional`\<`NullOr`\<`String`\>\>; `met_in_person`: `optional`\<`NullOr`\<`String`\>\>; `tasks_completed`: `optional`\<`NullOr`\<`String`\>\>; `meeting_notes`: `optional`\<`NullOr`\<`String`\>\>; `needs_tutor`: `optional`\<`NullOr`\<`String`\>\>; \}\>\>\>

Defined in: [shared/contracts/form-logs.ts:201](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/form-logs.ts#L201)

A scholar's recent submissions. Scholars see WAHF ids and times only; team leaders see the payloads.
