[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DockerPublishService](../README.md) / Entry

# Entry

One package's outcome in a docker-publish plan - see `getPlan`.

A `PublishTarget.Entry` with one field of its own, which is the shape that interface expects: a
target knows things about its own registry that no other target has a word for, and `detail` is
where it puts whatever the command should print beside the package.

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

<a id="property-image"></a> `image?`

</td>
<td>

`string`

</td>
<td>

The fully-qualified `<namespace>/<image>` this entry publishes to - unset only when the
 package's own `publish.docker.image` config is missing entirely (an `'error'` entry).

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
