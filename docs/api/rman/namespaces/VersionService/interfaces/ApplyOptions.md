[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / ApplyOptions

# ApplyOptions

Options of `VersionService.applyPlan`.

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

<a id="property-changelog"></a> `changelog?`

</td>
<td>

`boolean`

</td>
<td>

Also writes each bumped package's `CHANGELOG.md` (via `ChangelogService.generateToFile`,
 scoped to just the packages this run actually bumped) and folds those file changes into the
 same per-group commit, instead of requiring a separate `rman changelog --write` run.

 A monorepo root whose version moves gets its own changelog too, carried by its sync commit
 unless a group commit already carries that file. Under `changelog.groupBy: 'group'` a group's
 members share one file, written once. Each entry covers the commits since the package's
 pre-bump tag, or `changelog`'s own default boundary when that tag does not exist.

</td>
</tr>
<tr>
<td>

<a id="property-hookoutput"></a> `hookOutput?`

</td>
<td>

`"stderr"` \| `"stdout"`

</td>
<td>

Where the shell steps of `version.before`/`.exec`/`.after` write: `'stderr'` for a caller
 whose stdout is a document - `version --yes --json`. Default: the inherited stdout.

</td>
</tr>
<tr>
<td>

<a id="property-message"></a> `message?`

</td>
<td>

`string`

</td>
<td>

Overrides `.rmanrc version.commitMessage` (and the built-in default) for every group's
 commit this run produces - `{version}` and `{name}` (the packages' names, comma-separated)
 are still substituted the same way. A commit whose packages get different versions takes the
 message as given, with nothing substituted.

</td>
</tr>
<tr>
<td>

<a id="property-push"></a> `push?`

</td>
<td>

`boolean`

</td>
<td>

Push the resulting commit(s) and tag(s) to the remote once applied. Default false - same
 as a plain `npm version`, which never pushes on its own either. The branch and every tag of
 the release go up in one atomic push. Nothing is pushed when no package was bumped.

</td>
</tr>
</tbody>
</table>
