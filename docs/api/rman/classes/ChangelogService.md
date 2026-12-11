[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ChangelogService

# ChangelogService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had. `repository` left the signature because the application carries it.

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

Same as `getEntries`, and additionally - for every returned entry, when `options.write` is
set - prepends `entry.content` into that package's own changelog file (see `ChangelogService.Entry.filePath`).
Still pure with respect to console output: writing a file is a real, callable-for-its-own-
sake side effect (a "save this" request), not presentation, so it stays here rather than in
the CLI command - printing what happened is the command's job.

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
produces a real changelog. Packages that end up resolving to
the same hash (an explicit one, or several packages sharing one tag under fixed versioning)
only have their commits fetched once, not once per package.

Formatting comes from `.rmanrc changelog.template` - a *path* to a template file (not the
template text itself, to keep `.rmanrc` readable). The default is
`## {{title}} ({{date}})\n\n{{commits}}`. Placeholders:

- `{{title}}` - the entry's heading: the release tag that closes it, or
  `Unreleased — <label>` for an untagged segment;
- `{{date}}` - the tag's committer date, or today for an untagged segment;
- `{{commits}}` - the full grouped block, every section with its heading;
- `{{features}}` / `{{fixes}}` / `{{other}}` - the bullet lists alone, for a template with its
  own headings;
- `{{package}}` / `{{version}}` / `{{tag}}` - still bound, for a template that assembles its
  own heading. `{{package}}` for the repository root is `"<repo dir name> repository"`, and
  `{{version}}` comes from git tags, not the manifest - see `.rmanrc changelog.tagPattern`.

Run from inside a single package's own directory, it only covers that package unless
`options.fromRoot` says otherwise (see `Repository.currentPackage`).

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
