[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / lagsBehind

# lagsBehind()

```ts
function lagsBehind(entry): boolean;
```

Whether what is installed for `entry` is older than what its declared range already takes - an
install would move it with no manifest change, which is what `refresh` does under `--upgrade`.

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

`entry`

</td>
<td>

[`Entry`](../interfaces/Entry.md)

</td>
</tr>
</tbody>
</table>

## Returns

`boolean`
