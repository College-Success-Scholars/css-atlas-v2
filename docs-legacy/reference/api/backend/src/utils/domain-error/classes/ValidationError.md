[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/utils/domain-error](../README.md) / ValidationError

# Class: ValidationError

Defined in: [backend/src/utils/domain-error.ts:15](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L15)

The request was understood but a value is not acceptable.

## Extends

- `YieldableError`\<`this`\> & `object` & `Readonly`\<\{ `field`: `string`; `message`: `string`; \}\>

## Constructors

### Constructor

> **new ValidationError**(`args`): `ValidationError`

Defined in: node\_modules/effect/dist/Data.d.ts:798

#### Parameters

##### args

###### field

`string`

###### message

`string`

#### Returns

`ValidationError`

#### Inherited from

`Data.TaggedError("ValidationError")<{ readonly field: string; readonly message: string; }>.constructor`

## Properties

### field

> `readonly` **field**: `string`

Defined in: [backend/src/utils/domain-error.ts:16](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L16)

#### Inherited from

`Data.TaggedError("ValidationError").field`
