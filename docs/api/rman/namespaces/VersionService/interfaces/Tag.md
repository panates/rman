[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / Tag

# Tag

One tag `VersionService.applyPlan` created or found.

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

<a id="property-created"></a> `created`

</td>
<td>

`boolean`

</td>
<td>

`true` when this run created the tag, `false` when it already existed and was left alone.

</td>
</tr>
<tr>
<td>

<a id="property-group"></a> `group?`

</td>
<td>

`string`

</td>
<td>

The group whose release commit this tag names - the plan's `group` label. Unset on the
 repository's own release tag.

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

The tag name, e.g. `v1.2.0` or `pkg-a@1.2.0`.

</td>
</tr>
<tr>
<td>

<a id="property-release"></a> `release?`

</td>
<td>

`boolean`

</td>
<td>

True for the repository's own release tag, which belongs to no single package.

</td>
</tr>
</tbody>
</table>
