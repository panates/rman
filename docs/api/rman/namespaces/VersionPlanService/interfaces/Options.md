[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionPlanService](../README.md) / Options

# Options

Shared by every command that iterates packages (`run`/`build`/`test`/`exec`, `list`, `ci`,
 `clean`, `version`, `publish`, `changelog`) - narrows *which* packages a command applies to,
 independent of what the command actually does to them. The repository's own standing filter,
 `.rmanrc "skip"`, is applied by `filterPackages` itself rather than being an option here: it is
 the repository's statement, not the caller's.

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

<a id="property-bump"></a> `bump?`

</td>
<td>

`string`

</td>
<td>

One of the root scheme's own `bumpNames` (applied to every group that has real changes) or a
 concrete version it recognizes (applied as the literal new version wherever something
 changed) - either way, this replaces auto-detection entirely. Omit to auto-detect the bump
 per group from conventional-commit subjects since each package's/group's last release tag.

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
every platform, which is what a command that speaks for no one in particular says.

Declared as `CommandMetadata.platforms` and carried here; a repository never writes it.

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

<a id="property-ignoredirty"></a> `ignoreDirty?`

</td>
<td>

`boolean`

</td>
<td>

A package with uncommitted local changes is excluded from bumping (status `'skip'`)
 instead of aborting the whole plan (status `'error'`). Default false.

</td>
</tr>
<tr>
<td>

<a id="property-now"></a> `now?`

</td>
<td>

() => `Date`

</td>
<td>

Clock behind a monorepo root's calendar release version - injectable so tests are
 deterministic. Default `() => new Date()`.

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
or `'node,cargo'` as one comma-separated value.

**Which technology a package belongs to only became a per-package question when the walk
started finding nested packages of another platform**, and this is the filter that question
needs: in a polyglot repository `rman run build --platform node` is the whole npm half of it,
and there was no way to say that. Where every package is one technology it selects everything
or nothing, which is the honest answer rather than a flag that does nothing.

**Names, not globs.** A platform's name is a short identifier a plugin chose (`'node'`), so the
set of valid values is known and finite - which is also why a name that no package in the
repository belongs to is an **error** listing the ones that are there, the same call
`publish --target` makes. A glob would put this back to guessing, and a typo back to a silent
empty result.

</td>
</tr>
<tr>
<td>

<a id="property-preid"></a> `preid?`

</td>
<td>

`string`

</td>
<td>

Makes every computed bump a prerelease (`1.2.3` → `1.3.0-beta.1` for a `minor`, say)
 tagged with this identifier, instead of a normal release - same idea as
 `npm version <type> --preid <name>`. A group already sitting on a matching prerelease (same
 identifier) just has its prerelease counter incremented instead of jumping to a new base
 version - see `VersionScheme.next`. Has no effect when `bump` is an explicit semver version
 rather than a keyword (there's no bump left to "pre-fix" at that point).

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
</tbody>
</table>
