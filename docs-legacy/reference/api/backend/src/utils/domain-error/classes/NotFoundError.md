[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/utils/domain-error](../README.md) / NotFoundError

# Class: NotFoundError

Defined in: [backend/src/utils/domain-error.ts:21](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L21)

The thing asked for does not exist.

## Extends

- `YieldableError`\<`this`\> & `object` & `Readonly`\<\{ `resource`: `string`; `id?`: `string`; \}\>

## Constructors

### Constructor

> **new NotFoundError**(`args`): `NotFoundError`

Defined in: node\_modules/effect/dist/Data.d.ts:798

#### Parameters

##### args

###### resource

`string`

###### id?

`string`

#### Returns

`NotFoundError`

#### Inherited from

`Data.TaggedError("NotFoundError")<{ readonly resource: string; readonly id?: string; }>.constructor`

## Properties

### resource

> `readonly` **resource**: `string`

Defined in: [backend/src/utils/domain-error.ts:22](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L22)

#### Inherited from

`Data.TaggedError("NotFoundError").resource`

***

### id?

> `readonly` `optional` **id?**: `string`

Defined in: [backend/src/utils/domain-error.ts:23](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/utils/domain-error.ts#L23)

#### Inherited from

`Data.TaggedError("NotFoundError").id`
