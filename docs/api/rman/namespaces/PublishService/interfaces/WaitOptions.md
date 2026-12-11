[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / WaitOptions

# WaitOptions

Options of [PublishService.waitUntilAvailable](../functions/waitUntilAvailable.md).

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

<a id="property-intervalms"></a> `intervalMs?`

</td>
<td>

`number`

</td>
<td>

How long between rounds, in milliseconds. Default five seconds.

</td>
</tr>
<tr>
<td>

<a id="property-registry"></a> `registry?`

</td>
<td>

`string`

</td>
<td>

As in `Options` - the registry each package is asked on is resolved the same way.

</td>
</tr>
<tr>
<td>

<a id="property-timeoutms"></a> `timeoutMs?`

</td>
<td>

`number`

</td>
<td>

How long to keep asking, in milliseconds. Default five minutes.

</td>
</tr>
<tr>
<td>

<a id="property-userconfig"></a> `userconfig?`

</td>
<td>

`string`

</td>
<td>

Path to a custom `.npmrc` for the registry lookups.

</td>
</tr>
</tbody>
</table>
