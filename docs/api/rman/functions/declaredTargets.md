[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / declaredTargets

# declaredTargets()

```ts
function declaredTargets(pkg): string[] | undefined;
```

The targets a package **declares**, or `undefined` when it declares none - which is not the same
as an empty list, and the difference is what `claims` is asked about.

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
</tbody>
</table>

## Returns

`string`[] \| `undefined`
