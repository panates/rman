[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / runtimeDependenciesOf

# runtimeDependenciesOf()

```ts
function runtimeDependenciesOf(pkg, candidates): Package[];
```

The packages `pkg`'s artifact needs at run time - see `ManifestProvider.runtimeDependencies`.
 Every declared dependency when the provider has no opinion.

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

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`candidates`

</td>
<td>

readonly [`Package`](../../../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

## Returns

[`Package`](../../../classes/Package.md)[]
