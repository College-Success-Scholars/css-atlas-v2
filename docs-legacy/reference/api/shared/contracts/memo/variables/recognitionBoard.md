[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/memo](../README.md) / recognitionBoard

# Variable: recognitionBoard

> `const` **recognitionBoard**: `Struct`\<\{ `badgeText`: `String`; `rightLabel`: `String`; `bands`: `$Array`\<`Struct`\<\{ `id`: `Literals`\<readonly \[`"high"`, `"mid"`, `"low"`\]\>; `label`: `String`; `entries`: `$Array`\<`Struct`\<\{ `scholarName`: `String`; `scholarId`: `optional`\<`NullOr`\<`String`\>\>; `cohort`: `optional`\<`NullOr`\<`Number`\>\>; `isMentee`: `optional`\<`Boolean`\>; `course`: `String`; `assessment`: `String`; `grade`: `String`; `percent`: `Number`; \}\>\>; \}\>\>; \}\>

Defined in: [shared/contracts/memo.ts:105](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/memo.ts#L105)

The WAHF assignment-grade census in high (90–100%), mid (70–89%) and low (below 70%) bands.
