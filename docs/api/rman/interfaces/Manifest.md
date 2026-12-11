[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Manifest

# Manifest

A package's identity, however its ecosystem happens to record it.

Three fields rman needs of every package, plus the raw document for the commands that know what
ecosystem they are in.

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

What the package calls itself in its manifest. The directory name when no provider read one.

</td>
</tr>
<tr>
<td>

<a id="property-private"></a> `private?`

</td>
<td>

`boolean`

</td>
<td>

Excluded from publishing by the package's own declaration (`package.json#private`). Not the
 same as `.rmanrc "publish.skip"`, which is the *repository's* declaration about it.

</td>
</tr>
<tr>
<td>

<a id="property-raw"></a> `raw`

</td>
<td>

`any`

</td>
<td>

The document as the ecosystem wrote it. The `node` built-in's own commands read `package.json` fields
 the core has no opinion about (`scripts`, `publishConfig`, `engines`) off this.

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

The package's current version, as written in the manifest. `0.0.0` when no provider read one.

</td>
</tr>
</tbody>
</table>
