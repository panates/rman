[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CloudflarePublishService](../README.md) / PagesDeploy

# PagesDeploy

A deploy to Cloudflare Pages with `wrangler pages deploy`.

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

<a id="property-branch"></a> `branch`

</td>
<td>

`string`

</td>
<td>

The branch to deploy to, from `publish.cloudflare.branch`. Default `main`.

</td>
</tr>
<tr>
<td>

<a id="property-directory"></a> `directory`

</td>
<td>

`string`

</td>
<td>

The directory to upload, absolute. From `publish.cloudflare.directory`, default `dist`.

</td>
</tr>
<tr>
<td>

<a id="property-kind"></a> `kind`

</td>
<td>

`"pages"`

</td>
<td>

Always `pages`.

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

<a id="property-project"></a> `project`

</td>
<td>

`string`

</td>
<td>

The Pages project name, from `publish.cloudflare.project`.

</td>
</tr>
</tbody>
</table>
