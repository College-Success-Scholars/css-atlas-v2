[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/utils/domain-error](../README.md) / UnavailableError

# Class: UnavailableError

Defined in: [backend/src/utils/domain-error.ts:37](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L37)

A dependency (PDF renderer, external service) failed; retrying later may work.

## Extends

- `YieldableError`\<`this`\> & `object` & `Readonly`\<\{ `message`: `string`; \}\>

## Constructors

### Constructor

> **new UnavailableError**(`args`): `UnavailableError`

Defined in: node\_modules/effect/dist/Data.d.ts:798

#### Parameters

##### args

###### message

`string`

#### Returns

`UnavailableError`

#### Inherited from

`Data.TaggedError("UnavailableError")<{ readonly message: string; }>.constructor`
