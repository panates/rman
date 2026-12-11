[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishTarget](../README.md) / Context

# Context

What a target is handed, once per call.

`args` is the parsed argv, untyped: a target reads the options it declared out of it.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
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

`readonly`

</td>
<td>

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
<td>

The running application - its logger and services.

</td>
</tr>
<tr>
<td>

<a id="property-args"></a> `args`

</td>
<td>

`readonly`

</td>
<td>

`Record`\<`string`, `any`\>

</td>
<td>

The whole parsed argv - a target reads the options it declared out of this.

</td>
</tr>
<tr>
<td>

<a id="property-options"></a> `options`

</td>
<td>

`readonly`

</td>
<td>

[`Options`](Options.md)

</td>
<td>

The filters every target shares, read off argv once by the command.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

`readonly`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
<td>

The repository being published.

</td>
</tr>
</tbody>
</table>
