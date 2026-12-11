[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PluginContext

# PluginContext

What [Plugin.afterInitApplication](Plugin.md#afterinitapplication) is handed.

An object rather than a bare parameter so a member added later breaks nothing already written
against it - the same reason `CommandContext` is one, which has already paid for itself twice.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-app"></a> `app`

</td>
<td>

[`RmanApplication`](../classes/RmanApplication.md)

</td>
</tr>
</tbody>
</table>
