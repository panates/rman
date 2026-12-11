[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ChangelogService

# ChangelogService

Generates changelog entries from commits and writes them into each package's changelog file.
Reach it with `app.getService('changelog')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new ChangelogService(app): ChangelogService;
```

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`app`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`ChangelogService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### generateToFile()

```ts
generateToFile(options?): Promise<Entry[]>;
```

Same as `getEntries`, and additionally - for every returned entry -
prepends `entry.content` into that package's own changelog file (see `ChangelogService.Entry.filePath`).
Reporting what happened is the caller's job; the only output is the stale-marker warning below.

- A missing file is created, with any missing directory, under a `# Changelog` heading. A new
  entry goes right below that heading, and a `---` line separates it from the older ones.
- Each written file carries one `<!-- rman:documented-up-to <sha> -->` marker below the
  heading: the last commit it documents. The next run starts after that commit.
- A file that does not exist yet is filled from the whole history. A file without a marker
  falls back to the usual detection. A marker naming a commit that is not in HEAD's history is
  ignored, with a warning on stderr.
- `options.rebuild` deletes every file this run has an entry for before writing, and ignores
  the markers: each file is rebuilt from the whole history. An explicit `options.from` still
  sets the start.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ChangelogService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/ChangelogService/interfaces/Entry.md)[]\>

The entries written, oldest first per file.

#### Throws

Error for the same reasons as `getEntries`.

#### Example

```ts
const entries = await app.getService('changelog').generateToFile({ scope: '@my/pkg', fromRoot: true });
for (const entry of entries) console.log(`${entry.label}: ${entry.file}`);
```

***

### getEntries()

```ts
getEntries(options?): Promise<Entry[]>;
```

Computes a changelog entry per package (root included) from real commits only - either
everything since a given `--from <hash>` (applied the same way to every package), or, by
default, auto-detected per package instead (see `ChangeHashService.detect`). Pure: returns the
entries, never prints or touches `CHANGELOG.md` - see `generateToFile` for that.

A commit is attributed to every package its files fall under (root included, for anything
outside every package) - unless it's broad enough to count as a repo-wide change (see
`BROAD_COMMIT_THRESHOLD`/`ownersOf`), in which case it goes to root alone instead of being
repeated verbatim across most of the repository. Subject lines are grouped ✨ Features/🐛 Bug
Fixes/💬 General Changes on a best-effort Conventional Commits read; anything that doesn't parse
just lands in General Changes as-is, so a repo that doesn't follow that convention still gets a
usable list. `.rmanrc changelog.ignoreTypes` (cascaded, e.g. `[chore, dev]`) drops commits of
those types entirely instead - see `ignoreTypesConfig`. A release marker - a bare version-bump
commit (`"6.0.1"`), or any of the messages `version` itself writes - is always dropped
outright, regardless of `ignoreTypes`; see `isReleaseCommit`.

By default (or with `--from auto` explicitly), the boundary is auto-detected per package
instead of one shared one - see `ChangeHashService.detect`. A package that can't be resolved this way
(unpublished, no network, no matching tag) has never been released at all, so its whole
history counts as unreleased - the same view `version` takes, so a first-ever release still
produces a real changelog.

Formatting comes from `.rmanrc changelog.template` - a *path* to a template file (not the
template text itself). The default is
`## {{title}} ({{date}})\n\n{{commits}}`. Placeholders:

- `{{title}}` - the entry's heading: the release tag that closes it. For the untagged segment
  it is the tag `options.version` will get, or `Unreleased — <label>` without `options.version`.
  Under `groupBy: 'group'` with a `{name}` tag pattern, a group of several packages is headed
  `<label> <version>` instead of one member's tag;
- `{{date}}` - `YYYY-MM-DD`: the tagged commit's committer date, or today (UTC) for the untagged
  segment;
- `{{commits}}` - the full grouped block, every section with its heading;
- `{{features}}` / `{{fixes}}` / `{{other}}` - the bullet lists alone, for a template with its
  own headings;
- `{{package}}` / `{{version}}` / `{{tag}}` - still bound, for a template that assembles its
  own heading. `{{package}}` for the repository root is `"<repo dir name> repository"`.
  `{{version}}` is the version of the release tag that closes the entry (see
  `.rmanrc changelog.tagPattern`); for the untagged segment it is `options.version`, or the
  manifest's version without it.

Run from inside a single package's own directory, it only covers that package unless
`options.fromRoot` says otherwise (see `Repository.currentPackage`).

More rules a caller may meet:

- A commit counts as repo-wide when it touches at least 3 packages and more than half of all
  packages. It then goes to the root's entry only.
- A package that moved keeps its older commits: the move is followed through the manifest's
  renames (`git log --follow`).
- A release tag inside the range ends a release, so one package can get several entries,
  oldest first. `generateToFile` prepends them in that order, so the file reads newest first.
- A package with `.rmanrc "publish.skip"` is left out unless `options.includeSkipped` is set.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ChangelogService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/ChangelogService/interfaces/Entry.md)[]\>

#### Throws

Error when `changelog.template` names a file that does not exist.

#### Throws

Error when `changelog.startingAt` is not a version, release tag, date or commit.

#### Throws

Error when `changelog.scopes` or `changelog.groupFiles` is malformed, names a group or
package that does not exist, points outside the repository, or makes two groups share a file.

#### Throws

Error when `options.from` is not a commit git can list commits from.

#### Throws

Error when `options.platform` names a platform no package belongs to.

#### Example

```ts
const entries = await app.getService('changelog').getEntries({ from: 'v1.2.0' });
console.log(entries.map(e => e.content).join('\n'));
```
