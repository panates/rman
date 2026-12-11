[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / NpmPackageView

# NpmPackageView

What the registry knows about one package - the two halves `publish` needs, from one call.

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

<a id="property-latest"></a> `latest?`

</td>
<td>

`string`

</td>
<td>

The version the **`latest` dist-tag** points at, which is what a bare `npm install <name>`
 resolves to. Not necessarily the highest: a prerelease published under its own tag, or a
 patch to an older line, leaves `latest` where it was.

</td>
</tr>
<tr>
<td>

<a id="property-versions"></a> `versions`

</td>
<td>

`string`[]

</td>
<td>

Every version ever published, `latest` included.

</td>
</tr>
</tbody>
</table>
