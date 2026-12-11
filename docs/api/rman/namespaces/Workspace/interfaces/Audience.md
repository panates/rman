[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / Audience

# Audience

Who a selector block is being matched against - one package, as the three questions a block
 can ask about it.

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

<a id="property-isroot"></a> `isRoot`

</td>
<td>

`boolean`

</td>
<td>

Whether this is the root package, which `"[/]"` asks and every other block refuses.

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

`string`

</td>
<td>

What `"[platform:...]"` matches. `''` for a package no technology claimed.

</td>
</tr>
<tr>
<td>

<a id="property-selector"></a> `selector`

</td>
<td>

`string` \| `undefined`

</td>
<td>

What a glob matches. `undefined` on the first cascade pass, where the selector is still
 being worked out - see `_resolveSelectors` - so glob blocks are skipped.

</td>
</tr>
</tbody>
</table>
