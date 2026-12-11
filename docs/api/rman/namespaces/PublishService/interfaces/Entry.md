[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / Entry

# Entry

One package's outcome in a publish plan - see `getPlan`.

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

<a id="property-detail"></a> `detail?`

</td>
<td>

`string`

</td>
<td>

`PublishTarget.Entry`'s own field - what the core's `publish` prints beside the package
 name. Carries the dist-tag, so it shows in the plan and in `--dry-run --json`.

</td>
</tr>
<tr>
<td>

<a id="property-disttag"></a> `distTag?`

</td>
<td>

`string`

</td>
<td>

The dist-tag this entry will publish under - `--tag` when given, otherwise the version's own
prerelease identifier (`2.0.0-beta.1` → `beta`), and `undefined` for an ordinary release,
which npm puts on `latest`. Decided in the plan and read back by `applyPlan`.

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

The package this entry is for.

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

Why the entry has its status, in words for the plan's output.

</td>
</tr>
<tr>
<td>

<a id="property-registryversion"></a> `registryVersion?`

</td>
<td>

`string`

</td>
<td>

What the registry's **`latest` dist-tag** points at, if anything - only set once a registry
 check actually ran. Reported only: `getPlan` decides whether *this* version is published from
 the published `versions`, not from this.

</td>
</tr>
<tr>
<td>

<a id="property-staged"></a> `staged?`

</td>
<td>

`boolean`

</td>
<td>

Whether this entry goes into npm's staging queue rather than straight to the registry -
`--staged`, or the package's own `.rmanrc "publish.npm.staged"`. Decided in the plan and read
back by `applyPlan`, exactly as `distTag` is.

A staged entry still has status `publish`: `npm view` does not report the staging queue, so a
run repeated before the approval proposes the same package again.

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

`publish` when the registry lacks this version, `up-to-date` when it has it, `skip` when the
 package is left out, `error` when it cannot be published.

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

The package's local version, the one that would be published.

</td>
</tr>
</tbody>
</table>
