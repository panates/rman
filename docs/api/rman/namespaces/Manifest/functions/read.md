[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / read

# read()

```ts
function read(platform, dir): object;
```

Reads `dir`'s manifest through **the platform that already claimed it**, with the scheme that
platform brings, and the manifest's file name (empty when nothing was read).

When that platform reads nothing - `basePlatform`, or a provider that claimed the directory and
then found nothing in it - the result is a package named after its own directory at version
`0.0.0`, rather than an error.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`platform`

</td>
<td>

[`Platform`](../../../interfaces/Platform.md)

</td>
</tr>
<tr>
<td>

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`fileName`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`manifest`

</td>
<td>

[`Manifest`](../../../interfaces/Manifest.md)

</td>
</tr>
<tr>
<td>

`versionScheme`

</td>
<td>

[`VersionScheme`](../../../classes/VersionScheme.md)

</td>
</tr>
</tbody>
</table>
