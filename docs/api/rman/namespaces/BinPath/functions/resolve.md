[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / resolve

# resolve()

```ts
function resolve(app, cwd): string[];
```

Every provider's directories for `cwd`, concatenated in declaration order. Empty for a
 repository that names no plugin - the inherited PATH then stands on its own.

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
<tr>
<td>

`cwd`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`[]
