[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ListService](../README.md) / Item

# Item

One package as `ListService.getPackages` reports it.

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

<a id="property-dependencies"></a> `dependencies`

</td>
<td>

`string`[]

</td>
<td>

In-repo package names this one depends on - enough to build a dependency graph without a
 second call, e.g. `Object.fromEntries(items.map(i => [i.name, i.dependencies]))`.

</td>
</tr>
<tr>
<td>

<a id="property-depth"></a> `depth`

</td>
<td>

`number`

</td>
<td>

How far below the **root package** this one sits: `0` for the root itself, `1` for an ordinary
member, more for a package nested inside another.

A fact about the package rather than about this list's order, so it is still right under
`--toposort` - which reorders the rows and leaves the nesting where it is.

</td>
</tr>
<tr>
<td>

<a id="property-docker"></a> `docker?`

</td>
<td>

[`DockerPublishOptions`](../../../interfaces/DockerPublishOptions.md)

</td>
<td>

Present only when `"docker"` is one of `publishTargets` and `publish.docker` is configured -
 the raw `.rmanrc` config, unresolved (no namespace prefixing - see `DockerPublishService`).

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

`groupKey`'s name - the group's own name, `default`, the package's for a solo one, `root`.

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

Which release group the package versions with - `.rmanrc group`, the key `version` batches its
plan by: `default` for the implicit repo-wide group, `named:<name>` for a named one,
`solo:<package>` for `group: false`, and `__root__` for a monorepo's root, which belongs to
none. The same spelling `version --json` reports.

</td>
</tr>
<tr>
<td>

<a id="property-isroot"></a> `isRoot`

</td>
<td>

`boolean`

</td>
<td>

Whether this row *is* the root package - present only when `includeRoot` asked for it, or in
 a single-package repository where the root is the one member.

</td>
</tr>
<tr>
<td>

<a id="property-location"></a> `location`

</td>
<td>

`string`

</td>
<td>

The package directory, relative to the repository root, with the platform's separator.
 `"."` for the root package.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The package's name, from its manifest.

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

`string`

</td>
<td>

The technology that claimed this package's directory - `Package.provider`. Empty when none
 did, which is a repository naming no plugin.

</td>
</tr>
<tr>
<td>

<a id="property-private"></a> `private`

</td>
<td>

`boolean`

</td>
<td>

Whether the package is private (`Package.isPrivate`) - for npm, `"private": true` in
 `package.json`.

</td>
</tr>
<tr>
<td>

<a id="property-publishtargets"></a> `publishTargets`

</td>
<td>

`string`[]

</td>
<td>

Where this package actually ships - its own (cascaded) `.rmanrc "publish.target"` when it
 declares one, otherwise every registered target that claims it, which is the same question
 `publish` asks. Empty in a repository whose plugins contribute no target the package fits.

</td>
</tr>
<tr>
<td>

<a id="property-selector"></a> `selector`

</td>
<td>

`string`

</td>
<td>

What addresses this package - `"[glob]"` and `--scope` match it. The same as `name` wherever
 the technology names its packages, which is every Node repository; see `Package.selector`.

</td>
</tr>
<tr>
<td>

<a id="property-skippedtargets"></a> `skippedTargets`

</td>
<td>

`Record`\<[`PublishTargetName`](../../../type-aliases/PublishTargetName.md), `string`\>

</td>
<td>

The entries of `publishTargets` that `publish` would leave this package alone for, each with
 why - `.rmanrc "publish.skip"`, or the target's own rule (npm's `private`). Decided without the
 registry, so `{}` means "a candidate", not "will publish": whether the version is already out
 there is `publish --dry-run`'s answer.

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

[`PackageStatus`](../../Repository/type-aliases/PackageStatus.md)

</td>
<td>

The package's change status: `dirty` (uncommitted changes under it), `committed` (committed
but not yet on the upstream branch), `changed` (differs from `changedSince`), or `clean`.
`dirty` wins over the other two.

</td>
</tr>
<tr>
<td>

<a id="property-targetlabels"></a> `targetLabels`

</td>
<td>

`Record`\<[`PublishTargetName`](../../../type-aliases/PublishTargetName.md), `string`\>

</td>
<td>

What the table shows in place of a target's name, where the target says more for this
 package - npm's registry host when `publishConfig.registry` names one other than npm's own
 (`{ npm: 'npm.pkg.github.com' }`). A label only: `publishTargets` and `--target` keep the name.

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

The package's version, from its manifest.

</td>
</tr>
</tbody>
</table>
