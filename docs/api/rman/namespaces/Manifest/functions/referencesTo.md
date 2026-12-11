[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / referencesTo

# referencesTo()

```ts
function referencesTo(
   pkg, 
   dependency, 
   version, 
   current?
): Reference[];
```

`pkg`'s references to `dependency`, judged against `version` - see
 `ManifestProvider.referencesTo`. Empty where the provider has no opinion.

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

`dependency`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`current?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

[`Reference`](../../ManifestProvider/interfaces/Reference.md)[]
