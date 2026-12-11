[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / readPackageFilterOptions

# readPackageFilterOptions()

```ts
function readPackageFilterOptions(args): PackageFilterOptions;
```

Reads the package filter options from parsed command arguments - `scope`, `ignore`, `platform`,
`commandPlatforms`, `deps` and `dependents`. Copies the values as they are; nothing is validated
or split here.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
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
<td>

The parsed arguments of a command that declared [packageFilterOptions](../variables/packageFilterOptions.md).

</td>
</tr>
</tbody>
</table>

## Returns

[`PackageFilterOptions`](../interfaces/PackageFilterOptions.md)

The options to pass to [filterPackages](filterPackages.md). A flag that was not given is `undefined`.
