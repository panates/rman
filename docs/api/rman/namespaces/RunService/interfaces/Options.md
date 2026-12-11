[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / Options

# Options

Options of `RunService.runScript`. The inherited fields select packages by name, platform and
 dependency edge. An option left out falls back to the `.rmanrc "run.<script>"` block, as each
 field says.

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

Abort the rest of the run once a package fails. Default true. A package's own
 `run.<script>.bail` wins over this for that package.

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

Only run in packages with uncommitted changes, or with commits not yet on the upstream
 branch. Default: `run.<script>.changed` of the root, else false.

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

Only run in packages with a file that differs from this commit (any ref git accepts),
 committed or not. Default: `run.<script>.changedSince` of the root.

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
 the package's `run.<script>.logLevel`, then the root's `.rmanrc logLevel`, then 'info' - see
 `resolveRootLogLevel`.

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
or `'node,cargo'` as one comma-separated value. Names, not globs, compared case-insensitively.

A name that no package in the repository belongs to is an **error** listing the ones that are
there.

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

Show the live progress panel. Default: the root's `run.<script>.progress`, else true;
 auto-disabled when stdout isn't a TTY.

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
 (or its dependency's) never skips another. Omitted: the root's `run.<script>.topo` picks
 the order and each package's own decides whether it waits, else true.

</td>
</tr>
</tbody>
</table>
