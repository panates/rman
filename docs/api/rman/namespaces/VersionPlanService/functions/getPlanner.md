[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionPlanService](../README.md) / getPlanner

# getPlanner()

```ts
function getPlanner(app): VersionPlanService;
```

The planner the application's platforms contribute.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`app`

</td>
<td>

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`VersionPlanService`](../../../classes/VersionPlanService.md)

## Throws

Error when no registered platform contributes one - name one in `.rmanrc "platforms"`
or reach it through `extends`.
