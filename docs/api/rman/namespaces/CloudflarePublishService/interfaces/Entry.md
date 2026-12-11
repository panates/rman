[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CloudflarePublishService](../README.md) / Entry

# Entry

One package's outcome - a `PublishTarget.Entry` carrying where it deploys.

## Extends

- [`Entry`](../../PublishTarget/interfaces/Entry.md)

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

<a id="property-artifact"></a> `artifact?`

</td>
<td>

`object`

</td>
<td>

What `applyPlan` actually pushed, when the registry names it by content: `ref` is where it went
and `digest` the content address the registry returned. Set by a target on a published entry,
never in a plan - nothing has been pushed yet there.

</td>
</tr>
<tr>
<td>

`artifact.digest`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`artifact.ref`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-deploy"></a> `deploy?`

</td>
<td>

[`Deploy`](../type-aliases/Deploy.md)

</td>
<td>

Unset only on an `'error'` entry whose config could not be read.

</td>
</tr>
<tr>
<td>

<a id="property-detail"></a> `detail?`

</td>
<td>

`string`

</td>
<td>

Printed after the package name - docker's resolved `<namespace>/<image>`, for instance.

</td>
</tr>
<tr>
<td>

<a id="property-package"></a> `package`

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

<a id="property-reason"></a> `reason?`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

`"publish"` \| `"skip"` \| `"error"` \| `"up-to-date"`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>
