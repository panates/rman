[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishTarget](../README.md) / Entry

# Entry

One package's outcome for one target.

`'skip'` and `'error'` differ in what they do to the run: an error aborts before anything is
published, a skip is a package the plan deliberately leaves alone. A target may add fields of
its own (docker carries the resolved image reference); `detail` is the one the command prints,
so whatever a target wants shown beside a package goes there.

## Extended by

- [`Entry`](../../CloudflarePublishService/interfaces/Entry.md)
- [`Entry`](../../DockerPublishService/interfaces/Entry.md)
- [`Entry`](../../SpmPublishService/interfaces/Entry.md)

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

<a id="property-package"></a> `package`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

The package this entry is about.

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

Why the entry is `'skip'`, `'up-to-date'` or `'error'`, in one line. Usually absent on
 `'publish'`.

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

- `'publish'`: in a plan, to be published; returned by `applyPlan`, published.
- `'skip'`: deliberately left alone (a dirty package under `ignoreDirty`, say).
- `'up-to-date'`: the registry already has this version.
- `'error'`: cannot be, or failed to be, published - `reason` says why.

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

The version to publish, or already published - normally the package's current version.

</td>
</tr>
</tbody>
</table>
