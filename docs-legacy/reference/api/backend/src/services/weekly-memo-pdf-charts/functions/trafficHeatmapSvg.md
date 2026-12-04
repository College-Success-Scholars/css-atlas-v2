[**CSS Atlas API**](../../../../../README.md)

***

[CSS Atlas API](../../../../../README.md) / [backend/src/services/weekly-memo-pdf-charts](../README.md) / trafficHeatmapSvg

# Function: trafficHeatmapSvg()

> **trafficHeatmapSvg**(`sessions`, `slotMinutes?`): `string`

Defined in: [backend/src/services/weekly-memo-pdf-charts.ts:293](https://github.com/College-Success-Scholars/css-atlas-v2/blob/develop/backend/src/services/weekly-memo-pdf-charts.ts#L293)

Day × hour occupancy. 60-minute slots so labels stay readable in print.
Empty cells use the paper track; busier cells move toward OMSE red.

## Parameters

### sessions

[`PrintTrafficSession`](../type-aliases/PrintTrafficSession.md)[]

### slotMinutes?

`number` = `PRINT_TRAFFIC_HEAT_SLOT_MINUTES`

## Returns

`string`
