[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / ApplyOptions

# ApplyOptions

Shared by every command that iterates packages (`run`/`build`/`test`/`exec`, `list`, `ci`,
 `clean`, `version`, `publish`, `changelog`) - narrows *which* packages a command applies to,
 independent of what the command actually does to them. The repository's own standing filter,
 `.rmanrc "skip"`, is not an option here: `filterPackages` applies it itself.

## Extends

- [`Options`](Options.md)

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

<a id="property-access"></a> `access?`

</td>
<td>

`"public"` \| `"restricted"`

</td>
<td>

`npm publish --access <access>` - required by the registry for a *new* scoped package.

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

<a id="property-contents"></a> `contents?`

</td>
<td>

`string`

</td>
<td>

Subdirectory to publish from, relative to the package's own directory - only consulted when
 the package doesn't already declare its own `package.json` `publishConfig.directory` (npm's
 native mechanism for this, which always wins when present).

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

A package with uncommitted local changes is excluded (status `'skip'`) instead of aborting
 the whole plan (status `'error'`) - same as `version`'s own option. Default false.

</td>
</tr>
<tr>
<td>

<a id="property-otp"></a> `otp?`

</td>
<td>

`string`

</td>
<td>

`npm publish --otp <otp>` - a 2FA one-time password, for registries that require it.

</td>
</tr>
<tr>
<td>

<a id="property-packagemanager"></a> `packageManager?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

&hyphen;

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

<a id="property-registry"></a> `registry?`

</td>
<td>

`string`

</td>
<td>

Registry to check against (and, in `applyPlan`, publish to) - `.npmrc`'s own configured
 registry is used when omitted.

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

<a id="property-shipshere"></a> `shipsHere?`

</td>
<td>

(`pkg`) => `boolean`

</td>
<td>

Which packages are the npm target's (`shipsTo`) - every one the filters keep when omitted.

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

`npm stage publish` instead of `npm publish` - the version goes into npm's staging queue and
is not on the registry until a maintainer runs `npm stage approve`, which is where the 2FA
challenge moves to. `false` forces a direct publish even where the config asks for staging;
`undefined` leaves the decision to each package's `.rmanrc "publish.npm.staged"`. Decided in
the plan and recorded as `Entry.staged`.

</td>
</tr>
<tr>
<td>

<a id="property-tag"></a> `tag?`

</td>
<td>

`string`

</td>
<td>

`npm publish --tag <tag>` - the dist-tag to publish under, overriding what the version
itself implies.

**Usually unnecessary**: a prerelease is published under its own identifier (`2.0.0-beta.1`
→ `beta`) and a release under npm's `latest`, neither needing to be asked for. Pass this to
send a release somewhere other than `latest`, or a prerelease to a tag that is not its
identifier (`next` for every preview, say). See `distTagFor`.

Decided in the plan: printed beside each package and recorded as `Entry.distTag`.

</td>
</tr>
<tr>
<td>

<a id="property-userconfig"></a> `userconfig?`

</td>
<td>

`string`

</td>
<td>

Path to a custom `.npmrc`, for both the registry check and the actual publish.

</td>
</tr>
</tbody>
</table>
