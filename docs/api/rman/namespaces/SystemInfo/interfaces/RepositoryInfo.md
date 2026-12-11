[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / RepositoryInfo

# RepositoryInfo

The repository half of `rman info`, as returned by `getRepositoryInfo`.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The root package's name.

</td>
</tr>
<tr>
<td>

<a id="property-packagecount"></a> `packageCount`

</td>
<td>

`number`

</td>
<td>

How many packages the repository has. The monorepo root is not counted; a single-package
 repository counts as 1.

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms`

</td>
<td>

`string`[]

</td>
<td>

The technologies this run loaded, by `Platform.name`, in the order a directory is offered to
 them - so `["cargo", "node"]` means a directory both recognize is a Cargo package.

</td>
</tr>
<tr>
<td>

<a id="property-root"></a> `root`

</td>
<td>

`string`

</td>
<td>

The repository root, absolute.

</td>
</tr>
<tr>
<td>

<a id="property-type"></a> `type`

</td>
<td>

`"package"` \| `"monorepo"`

</td>
<td>

`'monorepo'` when the root declares workspace packages, `'package'` for a single-package
 repository.

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

`string`

</td>
<td>

The root package's version.

</td>
</tr>
</tbody>
</table>
