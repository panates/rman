[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ProgressSummary

# ProgressSummary

The final count of a [ProgressPanel](../classes/ProgressPanel.md)'s items, by outcome.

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

<a id="property-failedcount"></a> `failedCount`

</td>
<td>

`number`

</td>
<td>

Items whose status is `failed`.

</td>
</tr>
<tr>
<td>

<a id="property-skippedcount"></a> `skippedCount`

</td>
<td>

`number`

</td>
<td>

Items that are `skipped`, including those still `pending` (or `running`) when counted.

</td>
</tr>
<tr>
<td>

<a id="property-successcount"></a> `successCount`

</td>
<td>

`number`

</td>
<td>

Items whose status is `success`.

</td>
</tr>
</tbody>
</table>
