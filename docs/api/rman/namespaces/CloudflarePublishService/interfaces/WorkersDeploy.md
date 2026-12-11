[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CloudflarePublishService](../README.md) / WorkersDeploy

# WorkersDeploy

A deploy of a Cloudflare Worker with `wrangler deploy`.

## Extends

- `DeployBase`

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

<a id="property-config"></a> `config`

</td>
<td>

`string`

</td>
<td>

Absolute path of the wrangler configuration.

</td>
</tr>
<tr>
<td>

<a id="property-env"></a> `env?`

</td>
<td>

`string`

</td>
<td>

The wrangler environment, when one is named.

</td>
</tr>
<tr>
<td>

<a id="property-kind"></a> `kind`

</td>
<td>

`"workers"`

</td>
<td>

Always `workers`.

</td>
</tr>
<tr>
<td>

<a id="property-label"></a> `label`

</td>
<td>

`string`

</td>
<td>

What the plan prints beside the package.

</td>
</tr>
<tr>
<td>

<a id="property-marker"></a> `marker`

</td>
<td>

`string`

</td>
<td>

`<name>@<version>` - the Pages commit message and the Worker version's message, and what
 the plan looks for on a Pages project.

</td>
</tr>
<tr>
<td>

<a id="property-pkg"></a> `pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-tag"></a> `tag`

</td>
<td>

`string`

</td>
<td>

`v<version>` - the Worker version's tag, which the plan looks for.

</td>
</tr>
<tr>
<td>

<a id="property-variables"></a> `variables`

</td>
<td>

`Record`\<`string`, `string`\>

</td>
<td>

`--var` entries.

</td>
</tr>
</tbody>
</table>
