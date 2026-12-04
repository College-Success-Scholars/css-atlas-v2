[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/attendance](../README.md) / excuseInput

# Variable: excuseInput

> `const` **excuseInput**: `Struct`\<\{ `scholar_uid`: `Trim`; `week_num`: `Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>; `kind`: `Literals`\<readonly \[`"front_desk"`, `"study_session"`\]\>; `excuse_min`: `NullOr`\<`Number`\>; `description`: `decodeTo`\<`NullOr`\<`String`\>, `NullOr`\<`String`\>, `never`, `never`\>; \}\>

Defined in: [shared/contracts/attendance.ts:93](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/attendance.ts#L93)

Create, replace or clear one scholar's excuse for a campus week and kind.
`excuse_min` of null or 0 clears it; positive minutes require a description.
Exported so forms can run the same validation before submitting.
