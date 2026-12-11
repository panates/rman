[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / Options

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

<a id="property-bail"></a> `bail?`

</td>
<td>

`boolean`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-changed"></a> `changed?`

</td>
<td>

`boolean`

</td>
<td>

&hyphen;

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

<a id="property-fromroot"></a> `fromRoot?`

</td>
<td>

`boolean`

</td>
<td>

Run across the whole repository even when the current directory is inside a single package
 (which otherwise scopes the run to just that package, and skips the root's own pre/post
 bookend - see `Repository.currentPackage`). Has no effect when already at the repository
 root, or outside any known package.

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

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

[`LogLevel`](../../../type-aliases/LogLevel.md)

</td>
<td>

Verbosity of the classic per-step log (only applies when the live panel is off). Falls back to
 the root's `.rmanrc logLevel`, then 'info' - see `resolveRootLogLevel`.

</td>
</tr>
<tr>
<td>

<a id="property-parallel"></a> `parallel?`

</td>
<td>

`number` \| `boolean`

</td>
<td>

Max packages built at once: a number = that many, `false` = serial (1), `true` = CPU count.
 Omitted: the root's `.rmanrc run.<script>.concurrency`, else the CPU count.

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

<a id="property-progress"></a> `progress?`

</td>
<td>

`boolean`

</td>
<td>

Show the live progress panel. Default true; auto-disabled when stdout isn't a TTY.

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

<a id="property-topo"></a> `topo?`

</td>
<td>

`boolean`

</td>
<td>

Respect the package dependency graph: a package waits for its dependencies and is skipped
 if one fails. Default true (right for `build`). Set false for scripts like `lint`/`test`
 where packages are independent - order becomes alphabetical and one package's failure
 (or its dependency's) never skips another.

</td>
</tr>
</tbody>
</table>
