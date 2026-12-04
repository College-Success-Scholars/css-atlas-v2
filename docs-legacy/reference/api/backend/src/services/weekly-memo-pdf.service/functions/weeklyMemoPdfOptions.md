[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo-pdf.service](../README.md) / weeklyMemoPdfOptions

# Function: weeklyMemoPdfOptions()

> **weeklyMemoPdfOptions**(`report`): `object`

Defined in: [backend/src/services/weekly-memo-pdf.service.ts:118](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-pdf.service.ts#L118)

## Parameters

### report

[`WeeklyMemoReport`](../../weekly-memo-report.service/type-aliases/WeeklyMemoReport.md)

## Returns

`object`

### format

> **format**: `"letter"`

### landscape

> **landscape**: `boolean` = `false`

### printBackground

> **printBackground**: `boolean` = `true`

### preferCSSPageSize

> **preferCSSPageSize**: `boolean` = `true`

### displayHeaderFooter

> **displayHeaderFooter**: `boolean` = `true`

### headerTemplate

> **headerTemplate**: `string` = `"<div></div>"`

### footerTemplate

> **footerTemplate**: `string`

### margin

> **margin**: `object`

#### margin.top

> **top**: `string` = `"0.75in"`

#### margin.right

> **right**: `string` = `"0.75in"`

#### margin.bottom

> **bottom**: `string` = `"0.75in"`

#### margin.left

> **left**: `string` = `"0.75in"`

### waitForFonts

> **waitForFonts**: `boolean` = `true`
