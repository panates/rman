[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ImportService](../README.md) / Result

# Result

What `ImportService.importRepo` imported.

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

<a id="property-commitcount"></a> `commitCount`

</td>
<td>

`number`

</td>
<td>

How many commits were replayed, one per patch.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The imported package's name (from its own `package.json`, or its directory basename).

</td>
</tr>
<tr>
<td>

<a id="property-targetdir"></a> `targetDir`

</td>
<td>

`string`

</td>
<td>

Where it was placed, absolute.

</td>
</tr>
</tbody>
</table>
