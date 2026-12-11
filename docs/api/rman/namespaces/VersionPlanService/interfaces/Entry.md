[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionPlanService](../README.md) / Entry

# Entry

One package's outcome in a version plan - see `getPlan`.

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

<a id="property-from"></a> `from`

</td>
<td>

`string`

</td>
<td>

The package's current version, from its manifest.

</td>
</tr>
<tr>
<td>

<a id="property-group"></a> `group`

</td>
<td>

`string`

</td>
<td>

Human-readable group name: `'default'` for the implicit repo-wide group, the configured
 name for a named `group`, or the package's own name when it isn't grouped with anyone.

</td>
</tr>
<tr>
<td>

<a id="property-groupkey"></a> `groupKey`

</td>
<td>

`string`

</td>
<td>

Internal group identity packages are batched by (not for display) - see `resolveGroupKey`.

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

Human-readable explanation - e.g. why a package was skipped, or why it's being bumped
 despite having no commits of its own (a dependency of it changed elsewhere).

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

`"skip"` \| `"bump"` \| `"error"` \| `"no-change"`

</td>
<td>

`'bump'` to write `to`, `'no-change'` when nothing calls for a release, `'skip'` when the
 package is left out on purpose (not versioned, or dirty under `ignoreDirty`), `'error'` when
 the run must not go ahead.

</td>
</tr>
<tr>
<td>

<a id="property-to"></a> `to?`

</td>
<td>

`string`

</td>
<td>

The version this package would receive. Set for `'bump'`, and for an `'error'` entry that
 earned one (a package with uncommitted changes). **Never** set for `'skip'`. So `status`,
 not `to`, is what decides whether something is applied.

</td>
</tr>
</tbody>
</table>
