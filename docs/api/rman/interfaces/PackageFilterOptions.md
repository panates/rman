[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PackageFilterOptions

# PackageFilterOptions

Shared by every command that iterates packages (`run`/`build`/`test`/`exec`, `list`, `ci`,
 `clean`, `version`, `publish`, `changelog`) - narrows *which* packages a command applies to,
 independent of what the command actually does to them. The repository's own standing filter,
 `.rmanrc "skip"`, is not an option here: `filterPackages` applies it itself.

## Extended by

- [`Options`](../namespaces/PublishTarget/interfaces/Options.md)
- [`Options`](../namespaces/CiService/interfaces/Options.md)
- [`Options`](../namespaces/CleanService/interfaces/Options.md)
- [`Options`](../namespaces/PublishService/interfaces/Options.md)
- [`Options`](../namespaces/CloudflarePublishService/interfaces/Options.md)
- [`Options`](../namespaces/DockerPublishService/interfaces/Options.md)
- [`Options`](../namespaces/SpmPublishService/interfaces/Options.md)
- [`Options`](../namespaces/ChangelogService/interfaces/Options.md)
- [`Options`](../namespaces/ExecService/interfaces/Options.md)
- [`Options`](../namespaces/ListService/interfaces/Options.md)
- [`Options`](../namespaces/RunService/interfaces/Options.md)
- [`Options`](../namespaces/VersionPlanService/interfaces/Options.md)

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
</tbody>
</table>
