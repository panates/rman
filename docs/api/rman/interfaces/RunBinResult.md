[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunBinResult

# RunBinResult

What [runBin](../functions/runBin.md) resolves with - only on success; a failure rejects.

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

<a id="property-code"></a> `code`

</td>
<td>

`number`

</td>
<td>

The exit code - always `0`, since a non-zero exit rejects.

</td>
</tr>
<tr>
<td>

<a id="property-output"></a> `output`

</td>
<td>

`string`

</td>
<td>

Captured stdout+stderr, only with `stdio: 'pipe'`.

</td>
</tr>
</tbody>
</table>
