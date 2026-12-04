[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/utils/domain-error](../README.md) / ForbiddenError

# Class: ForbiddenError

Defined in: [backend/src/utils/domain-error.ts:27](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L27)

The caller may not do this.

## Extends

- `YieldableError`\<`this`\> & `object` & `Readonly`\<\{ `reason`: `string`; \}\>

## Constructors

### Constructor

> **new ForbiddenError**(`args`): `ForbiddenError`

Defined in: node\_modules/effect/dist/Data.d.ts:798

#### Parameters

##### args

###### reason

`string`

#### Returns

`ForbiddenError`

#### Inherited from

`Data.TaggedError("ForbiddenError")<{ readonly reason: string; }>.constructor`

## Properties

### reason

> `readonly` **reason**: `string`

Defined in: [backend/src/utils/domain-error.ts:28](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L28)

#### Inherited from

`Data.TaggedError("ForbiddenError").reason`
