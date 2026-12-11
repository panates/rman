[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / Node

# Node

One directory in the walk's result: which technology claimed it, and what sits below it.

A plain tree rather than `Package`s, keeping the line `Provider` draws: `Repository.create`
turns this into packages, so identity stays with the manifest provider and discovery stays
with this one.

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

<a id="property-children"></a> `children`

</td>
<td>

`Node`[]

</td>
<td>

The nodes for the package directories directly below it, in the order the platform gave
 them. Empty for a leaf.

</td>
</tr>
<tr>
<td>

<a id="property-dirname"></a> `dirname`

</td>
<td>

`string`

</td>
<td>

Absolute path to the directory.

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

[`Platform`](../../../interfaces/Platform.md)

</td>
<td>

The technology that claimed it - `basePlatform` when none did, so a reader needs no guard.

</td>
</tr>
</tbody>
</table>
