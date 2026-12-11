[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PluginRepositoryContext

# PluginRepositoryContext

What [Plugin.afterInitRepository](Plugin.md#afterinitrepository) is handed - the application, plus the repository that now
 exists.

## Extends

- [`PluginContext`](PluginContext.md)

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

<a id="property-app"></a> `app`

</td>
<td>

[`RmanApplication`](../classes/RmanApplication.md)

</td>
<td>

The running application. Its `repository` throws in `afterInitApplication` - none exists
 yet.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

[`Repository`](../classes/Repository.md)

</td>
<td>

The resolved repository - every package found and its config interpolated.

</td>
</tr>
</tbody>
</table>
