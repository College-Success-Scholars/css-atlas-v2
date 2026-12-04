[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/users](../README.md) / directoryQuery

# Variable: directoryQuery

> `const` **directoryQuery**: `Struct`\<\{ `view`: `optional`\<`Literals`\<readonly \[`"flat"`, `"grouped"`\]\>\>; `search`: `optional`\<`decodeTo`\<`String`, `String`, `never`, `never`\>\>; `sort`: `optional`\<`Literals`\<readonly \[`"asc"`, `"desc"`\]\>\>; `team`: `optional`\<`decodeTo`\<`$Array`\<`String`\>, `Union`\<readonly \[`String`, `$Array`\<`String`\>\]\>, `never`, `never`\>\>; `programRole`: `optional`\<`decodeTo`\<`$Array`\<`String`\>, `Union`\<readonly \[`String`, `$Array`\<`String`\>\]\>, `never`, `never`\>\>; `cohort`: `optional`\<`decodeTo`\<`$Array`\<`Number`\>, `decodeTo`\<`$Array`\<`String`\>, `Union`\<readonly \[`String`, `$Array`\<`String`\>\]\>, `never`, `never`\>, `never`, `never`\>\>; `limit`: `optional`\<`Union`\<readonly \[`Number`, `decodeTo`\<`Number`, `String`, `never`, `never`\>\]\>\>; `cursor`: `optional`\<`String`\>; `group`: `optional`\<`decodeTo`\<`String`, `String`, `never`, `never`\>\>; \}\>

Defined in: [shared/contracts/users.ts:147](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/users.ts#L147)

Directory search, filter and paging. Every parameter is optional; the handler
applies the defaults (flat view, A to Z, one page of 24). `cursor` is opaque.
Exported so the client and tests can run the same validation.
