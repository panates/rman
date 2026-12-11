[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / readParallelOptions

# readParallelOptions()

```ts
function readParallelOptions(args): object;
```

The scheduling half of `forEachPackage`'s options, read off argv - the mirror of
 `readRunOptions` for a command that declared `parallelOptions`.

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

`args`

</td>
<td>

`any`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`bail?`

</td>
<td>

`boolean`

</td>
</tr>
<tr>
<td>

`parallel?`

</td>
<td>

`number` \| `boolean`

</td>
</tr>
<tr>
<td>

`progress?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>
