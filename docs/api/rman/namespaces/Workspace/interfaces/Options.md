[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / Options

# Options

What [Workspace.create](../../../classes/Workspace.md#create) takes.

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

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
<td>

The application every `Package` is constructed against.

</td>
</tr>
<tr>
<td>

<a id="property-deep"></a> `deep?`

</td>
<td>

`number`

</td>
<td>

How far the walk descends before giving up. Defaults to 10.

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms?`

</td>
<td>

[`Platform`](../../../interfaces/Platform.md)[]

</td>
<td>

Technologies to start with. They come first, so each level's own are appended after them.
 `Repository.create` passes the ones already on the application.

</td>
</tr>
<tr>
<td>

<a id="property-plugins"></a> `plugins?`

</td>
<td>

[`Plugin`](../../../interfaces/Plugin.md)[]

</td>
<td>

Plugins to start with. They come first; each level's own are appended after them.
 `Repository.create` passes none.

</td>
</tr>
<tr>
<td>

<a id="property-presets"></a> `presets?`

</td>
<td>

readonly `string`[]

</td>
<td>

rman's own presets, laid under the **root**'s config. Defaults to `["node"]` (`DEFAULT_PRESETS`); an
empty list is a caller asking for a bare core, with nothing but what it registered itself.

</td>
</tr>
<tr>
<td>

<a id="property-reader"></a> `reader?`

</td>
<td>

`ConfigReader`

</td>
<td>

The reader levels are read with. Supply one to read from somewhere other than the disk.

</td>
</tr>
</tbody>
</table>
