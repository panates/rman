[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / StepLog

# StepLog

One step of an item, as the recap shows it - see `ProgressItem.steps`.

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

<a id="property-label"></a> `label`

</td>
<td>

`string`

</td>
<td>

`before: rman check` - the slot and what ran in it.

</td>
</tr>
<tr>
<td>

<a id="property-lines"></a> `lines`

</td>
<td>

`string`[]

</td>
<td>

The output lines the step printed, without line endings.

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status?`

</td>
<td>

`"success"` \| `"failed"`

</td>
<td>

Unset while it runs, and for a step that never got to end.

</td>
</tr>
</tbody>
</table>
