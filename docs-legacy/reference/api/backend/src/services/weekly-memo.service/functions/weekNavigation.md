[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo.service](../README.md) / weekNavigation

# Function: weekNavigation()

> **weekNavigation**(`data`): `object`

Defined in: [backend/src/services/weekly-memo.service.ts:53](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo.service.ts#L53)

The campus weeks the week picker offers (weeks with traffic, the selected
week and the current week) and the selected week's neighbours.

## Parameters

### data

#### trafficWeeklyData

readonly `object`[]

#### selectedWeekNumber

`number`

#### currentCampusWeek

`number`

## Returns

`object`

### availableWeeks

> `readonly` **availableWeeks**: readonly `number`[]

### prevWeek

> `readonly` **prevWeek**: `number`

### nextWeek

> `readonly` **nextWeek**: `number`

### currentCampusWeek

> `readonly` **currentCampusWeek**: `number`
