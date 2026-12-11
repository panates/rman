[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / VarsMap

# ~~VarsMap~~

An object with an optional `vars` block - the same shape as [ScopedVars](../../../interfaces/ScopedVars.md).

## Deprecated

Use [ScopedVars](../../../interfaces/ScopedVars.md). To be removed in the next major version.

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

<a id="property-vars"></a> ~~`vars?`~~

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
</tbody>
</table>
