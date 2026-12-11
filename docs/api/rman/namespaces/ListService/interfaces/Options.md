[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ListService](../README.md) / Options

# Options

Shared by every command that iterates packages (`run`/`build`/`test`/`exec`, `list`, `ci`,
 `clean`, `version`, `publish`, `changelog`) - narrows *which* packages a command applies to,
 independent of what the command actually does to them. The repository's own standing filter,
 `.rmanrc "skip"`, is not an option here: `filterPackages` applies it itself.

## Extends

- [`PackageFilterOptions`](../../../interfaces/PackageFilterOptions.md)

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

<a id="property-changed"></a> `changed?`

</td>
<td>

`boolean`

</td>
<td>

Only include packages the developer has touched but not pushed (dirty, or committed and not
 yet on the upstream branch) - or, with `changedSince`, since that specific commit/hash.
 **Question C, never a release question**: after a push `git cherry` is empty and everything
 reads `clean`, which does not mean there is nothing left to release.

</td>
</tr>
<tr>
<td>

<a id="property-changedsince"></a> `changedSince?`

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

<a id="property-commandplatforms"></a> `commandPlatforms?`

</td>
<td>

`string`[]

</td>
<td>

The technologies the **command itself** is for - `clean` and `ci` are npm's alone. Absent means
every platform.

Declared as `CommandMetadata.platforms` and carried here; a repository never writes it. Applied
before `platform`, which narrows further inside it; a repository holding none of these
technologies yields no packages rather than an error.

</td>
</tr>
<tr>
<td>

<a id="property-dependents"></a> `dependents?`

</td>
<td>

`boolean`

</td>
<td>

Also include every package that depends on the matched set (transitively) - e.g. to test
 everything that could be affected by a scoped library's change.

</td>
</tr>
<tr>
<td>

<a id="property-deps"></a> `deps?`

</td>
<td>

`boolean`

</td>
<td>

Also include every package the matched set depends on (transitively) - e.g. to build
 everything a scoped app actually needs.

</td>
</tr>
<tr>
<td>

<a id="property-ignore"></a> `ignore?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Exclude packages whose selector matches at least one of these globs (or `"/"`) - applied
 after `scope`.

</td>
</tr>
<tr>
<td>

<a id="property-includeroot"></a> `includeRoot?`

</td>
<td>

`boolean`

</td>
<td>

Also report the **root package**, first, as the row the members' `depth` is measured from.
Off by default: the list is otherwise the workspace members only. Has no effect in a
single-package repository, whose one member already is the root.

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Only include packages belonging to one of these **platforms** (`Package.provider`) - `['node']`,
or `'node,cargo'` as one comma-separated value. Names, not globs, compared case-insensitively.

A name that no package in the repository belongs to is an **error** listing the ones that are
there.

</td>
</tr>
<tr>
<td>

<a id="property-scope"></a> `scope?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Only include packages whose selector (`Package.selector`, the name for a Node package)
 matches at least one of these globs (e.g. `@scope/*`), or **`"/"`** for the repository's own
 root package - see `ROOT_SELECTOR`.

</td>
</tr>
<tr>
<td>

<a id="property-toposort"></a> `toposort?`

</td>
<td>

`boolean`

</td>
<td>

Topological order (dependencies before dependents) instead of lexical by directory.

</td>
</tr>
</tbody>
</table>
