[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / RepositoryInfo

# RepositoryInfo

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

&hyphen;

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

&hyphen;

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

&hyphen;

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

&hyphen;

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

&hyphen;

</td>
</tr>
</tbody>
</table>
