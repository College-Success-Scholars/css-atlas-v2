[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/mentee-mcf-prefill.service](../README.md) / buildMcfPrefill

# Function: buildMcfPrefill()

> **buildMcfPrefill**(`input`): `object`

Defined in: [backend/src/services/mentee-mcf-prefill.service.ts:71](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/mentee-mcf-prefill.service.ts#L71)

## Parameters

### input

[`BuildMcfPrefillInput`](../interfaces/BuildMcfPrefillInput.md)

## Returns

### url

> `readonly` **url**: `string` = `Schema.String`

Fully encoded Google Forms URL, ready to open in a new tab.

### weekStart

> `readonly` **weekStart**: `string` = `Schema.String`

Program-local current-week Monday, YYYY-MM-DD.

### generatedAt

> `readonly` **generatedAt**: `string` = `Schema.String`

ISO instant the URL was constructed.
