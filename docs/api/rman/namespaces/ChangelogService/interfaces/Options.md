[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangelogService](../README.md) / Options

# Options

Options of `ChangelogService.getEntries` and `ChangelogService.generateToFile`. The inherited
 fields select packages by name, platform and dependency edge.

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
every platform.

Declared as `CommandMetadata.platforms` and carried here; a repository never writes it. Applied
before `platform`, which narrows further inside it; a repository holding none of these
technologies yields no packages rather than an error.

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
 `ChangeHashService.detect`'s `catchUpFile`.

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
 own most recent release tag first - the same lookup `version` (`VersionPlanService.detectBoundary`) and `changed` use, so this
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

<a id="property-omitcommits"></a> `omitCommits?`

</td>
<td>

`ReadonlySet`\<`string`\>

</td>
<td>

Full shas of commits to leave out of every entry, for a caller that already shows them
 elsewhere - see `Entry.commits`.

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

The version of the release being prepared, not tagged yet. The commits no release tag
 closes then get an entry headed by the tag this version will get, dated today, with
 `{{version}}` set to it - and that entry is written even under `unreleased: false`.
 Without it, that entry is headed `Unreleased — <label>` and `{{version}}` is the manifest's
 version. Entries a tag closes always take their version from the tag. Pass it when the notes
 are written before the release is tagged, as `version --changelog` does.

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
