[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / shipsTo

# shipsTo()

```ts
function shipsTo(pkg, target): boolean;
```

Whether `pkg` ships to `target`: its own `publish.target` decides when it has one, and the
target's `platforms`/`claims` decide when it does not.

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

`pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
</tr>
<tr>
<td>

`target`

</td>
<td>

[`PublishTarget`](../interfaces/PublishTarget.md)

</td>
</tr>
</tbody>
</table>

## Returns

`boolean`
