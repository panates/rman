[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / targetsOf

# targetsOf()

```ts
function targetsOf(app, pkg): PublishTarget[];
```

Every registered target `pkg` ships to, in registration order. Ask this (or `shipsTo`) rather
 than reading `publish.target`, so a caller agrees with `publish` and `rman list`.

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

[`RmanApplication`](../classes/RmanApplication.md)

</td>
</tr>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`PublishTarget`](../interfaces/PublishTarget.md)[]
