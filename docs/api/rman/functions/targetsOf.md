[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / targetsOf

# targetsOf()

```ts
function targetsOf(app, pkg): PublishTarget[];
```

Every registered target `pkg` ships to, in registration order. The single answer to "where does
 this package go", so `publish` and `list --json` cannot disagree about it.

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
