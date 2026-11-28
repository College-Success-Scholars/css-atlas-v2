[**CSS Atlas API**](../../../../README.md)

***

[CSS Atlas API](../../../../README.md) / [shared/contracts/mentees](../README.md) / SectionResult

# Type Alias: SectionResult\<T\>

> **SectionResult**\<`T`\> = \{ `ok`: `true`; `data`: `T`; `loadedAt`: `string`; \} \| \{ `ok`: `false`; `error`: *typeof* `sectionError.Type`; \}

Defined in: [shared/contracts/mentees.ts:64](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/shared/contracts/mentees.ts#L64)

An independently recoverable section; never a successful empty after an error.

## Type Parameters

### T

`T`
