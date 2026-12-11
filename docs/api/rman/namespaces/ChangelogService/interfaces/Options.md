[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangelogService](../README.md) / Options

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

<a id="property-commithash"></a> `commitHash?`

</td>
<td>

`boolean`

</td>
<td>

Whether each line ends with its commit's short sha - `.rmanrc changelog.commitHash` when
 omitted, and `true` when neither says. See `withCommitHash`.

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

<a id="property-filepath"></a> `filePath?`

</td>
<td>

`string`

</td>
<td>

Where a package's changelog file lives, relative to *that package's own* directory -
 default `'CHANGELOG.md'`. Applies the same way to every package; for a package that wants
 its own filename instead, use `.rmanrc changelog.filePath` (cascaded, per-package
 overridable) rather than this option - see `resolveFilePath`. Consulted even without
 `write`: when auto-detecting, if this file already exists its own last-modifying commit
 also lower-bounds the boundary, so a stale file (last updated for an older version than
 what's actually published) doesn't get changes silently skipped over - see
 `detectChangeHash`'s `catchUpFile`.

</td>
</tr>
<tr>
<td>

<a id="property-from"></a> `from?`

</td>
<td>

`string`

</td>
<td>

Generate the changelog since this commit/hash - applied the same way to every package.
 Default (also `"auto"` explicitly): auto-detect it per package instead, from that package's
 own most recent release tag first - the same lookup `VersionService`/`changed` use, so this
 never disagrees with them - falling back to whatever its own ecosystem's registry reports
 only when it has no tag yet (`ManifestProvider.publishedVersion`, and only ever to guess a
 tag name - see `ChangeHashService.detect`); a package this can't be resolved for either way (never
 tagged, unpublished, no plugin) has never been released at all, so its whole history counts
 as unreleased - the same view `version` takes.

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

Generate for the whole repository even when the current directory is inside a single
 package (which otherwise scopes it to just that package) - see `Repository.currentPackage`.

</td>
</tr>
<tr>
<td>

<a id="property-groupby"></a> `groupBy?`

</td>
<td>

`"package"` \| `"group"`

</td>
<td>

What one changelog file is about - a package, or the group of packages that release
 together. `.rmanrc changelog.groupBy` (read off the root) when omitted, and `'package'` when
 neither says. See `changelogGroupBy` and `partitionTargets`.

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

<a id="property-includeskipped"></a> `includeSkipped?`

</td>
<td>

`boolean`

</td>
<td>

A package with `.rmanrc "publish.skip"` is excluded by default - little point changelogging
 something that's never actually released. Set true to generate for it anyway.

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

[`Progress`](Progress.md)

</td>
<td>

Where this run reports what it is doing, so a caller can draw a panel. Left out, nothing is
 reported and nothing is printed - see `Progress`.

</td>
</tr>
<tr>
<td>

<a id="property-rebuild"></a> `rebuild?`

</td>
<td>

`boolean`

</td>
<td>

Regenerate each file from the whole history rather than appending to what is there: the
 file's own marker and `catchUpFile` are both ignored, and every file this run writes is
 emptied first. Only meaningful with `write`; an explicit `from` still wins over it.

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

<a id="property-startingat"></a> `startingAt?`

</td>
<td>

`string`

</td>
<td>

Where this package's changelog begins - a version or release tag, a `YYYY-MM-DD` date, or a
 commit. Releases below it are left out. `.rmanrc changelog.startingAt` when omitted; see
 `resolveStartingPoint` for how the three forms are told apart.

</td>
</tr>
<tr>
<td>

<a id="property-unreleased"></a> `unreleased?`

</td>
<td>

`boolean`

</td>
<td>

Whether the not-yet-released commits get an entry - `.rmanrc changelog.unreleased` when
 omitted, and `true` when neither says. A caller passing `version` always gets it, since that
 names the release being cut; see `resolveUnreleased`.

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version?`

</td>
<td>

`string`

</td>
<td>

The version these entries are being generated *for* - what `{{version}}` renders as.
 Without it the version is read back from git tags (see `resolveVersion`), which is only
 correct once the release being described has actually been tagged. A caller generating
 notes for a release that doesn't exist yet - `version --changelog` writing the entry before
 it commits and tags, or a CI step producing release notes ahead of the bump - already knows
 the number and has to say so, otherwise every entry ends up labelled with the *previous*
 release's version.

</td>
</tr>
<tr>
<td>

<a id="property-write"></a> `write?`

</td>
<td>

`boolean`

</td>
<td>

Set by `generateToFile`; there is no reason for a caller to pass it. It tells `getEntries`
that the entries are about to be **appended to a file**, which is what makes the file's own
record of where it stopped the right boundary - see `resolveBoundary`. A print run asks a
different question and deliberately ignores all of it.

</td>
</tr>
</tbody>
</table>
