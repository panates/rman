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
 name. Carries the dist-tag, so where a version is going is visible in the plan and in
 `--dry-run --json` without the core knowing anything about npm.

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
which npm puts on `latest`.

**Decided in the plan and read back by `applyPlan`, rather than recomputed there.** The plan
is what a reader confirms and what a pipeline gates on, so the tag has to be part of what it
says; recomputing at publish time would let the two disagree about where a package is going.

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

<a id="property-registryversion"></a> `registryVersion?`

</td>
<td>

`string`

</td>
<td>

What the registry's **`latest` dist-tag** points at, if anything - only set once a registry
 check actually ran. Reported rather than compared: whether *this* version is published is a
 different question, and `getPlan` answers it from the published `versions`.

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
`--staged`, or the package's own `.rmanrc "publish.npm.staged"`.

Decided in the plan and read back by `applyPlan`, exactly as `distTag` is: a plan that said
"staged" while the command published directly would be the one disagreement that cannot be
undone, since a live version cannot be unpublished after 72 hours.

**A staged entry still reads `publish`, not a status of its own**, and that is a limitation
rather than a decision: rman's question is "is this version on the registry", and a pending
version is not - `npm view` does not report the queue. So a second run proposes the same
package again, and whether npm accepts a duplicate stage is npm's answer to give, not rman's
to guess. Watch this if a run is ever repeated before an approval.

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
