[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / GithubReleaseService

# GithubReleaseService

Plans and creates the repository's GitHub Release for the version `version` tagged. Reach it
with `app.getService('githubRelease')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new GithubReleaseService(app): GithubReleaseService;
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

`GithubReleaseService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### applyPlan()

```ts
applyPlan(plan): Promise<Entry[]>;
```

Creates the repository's GitHub Release, then uploads whatever `githubRelease.assets` globs
match, across every package. The body covers **every** package that shipped under this
release, since the tag covers all of their code either way.

Each package's notes are bounded by the *previous repository release*, and headed with that
package's own version, so a repo whose packages sit on different version lines still reads
correctly. A package with nothing in that range simply contributes no section, which is also
how a package that didn't ship in this release is left out.

Under `githubRelease.perGroup` it creates one release per `'publish'` entry instead: notes and
assets from that group's packages only (the root's go with the followed group), and every
group but the followed one is created with GitHub's `make_latest: false`.

An existing release for the tag is updated rather than treated as a failure, so a re-run after
a partial failure converges.

- Only `'publish'` entries are acted on; the others come back unchanged.
- Notes start after the previous repository release. Without one, each package starts after
  its own previous tag, or at the first commit when it has none. Under `perGroup` each package
  always starts after its own previous tag. In both cases a monorepo's root starts after the
  newest previous tag among the packages the release covers.
- The root's section holds the commits that belong to no single package: those touching only
  files outside every package, and those touching more than half of the packages. A commit
  another section of the same body carries is not repeated in it.
- The release is named after its tag. `githubRelease.draft` sets the draft flag.
  `githubRelease.prerelease` sets the prerelease flag; unset, it is whether the version is a
  prerelease (never for a calendar version).
- Every `@name` outside code in the body is put in backticks, so GitHub notifies nobody. A body
  over 125,000 characters is cut at a line break and ends with a note pointing at the
  changelog files.
- `githubRelease.assets` globs are resolved against each package's own directory. Each file is
  uploaded under its base name.
- Needs `GITHUB_TOKEN` or `GH_TOKEN` in the environment.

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

`plan`

</td>
<td>

[`Entry`](../namespaces/GithubReleaseService/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/GithubReleaseService/interfaces/Entry.md)[]\>

The plan, with each entry that failed turned into `'error'` and the GitHub error as
its `reason`. Nothing is thrown for a failed release.

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

Computes what `github-release` *would* do - **one** release per run, or one per group under `githubRelease.perGroup`.

A GitHub Release is a property of the repository, not of a package: the tag covers the whole
source tree, so everything that shipped under it belongs in it. There is **no opt-in**.
Re-running is harmless - an existing release for the tag reads `'up-to-date'`.

The release is identified by the repository's own version (the root's - see
`VersionPlanService`'s `buildRootEntry`): its release tag when that version is a calendar one, and
otherwise the tag of the single shared version, which is the group's own tag. Whether a release
exists for that tag decides `'up-to-date'` vs `'publish'`.

Uncommitted changes anywhere make it `'error'` unless `options.ignoreDirty` downgrades it to
`'skip'`. An unresolvable `owner/repo`, or a lookup that fails for any reason other than "no
such release", is `'error'` too.

- `owner/repo` comes from `options.repository`, then the root's `githubRelease.repository`,
  then the `origin` remote. Only a `github.com` remote is understood, in SSH
  (`git@github.com:owner/repo.git`) or HTTPS form.
- A release tag that does not exist in this clone is `'error'`: run `version` first, or fetch
  the tags.
- Only a 404 from GitHub means "not released". The lookup needs `GITHUB_TOKEN` or `GH_TOKEN` in
  the environment; without one the entry is `'error'`. `deps.releaseExists` replaces the lookup.
- The dirty check comes before the tag check, so with `ignoreDirty` a dirty tree is `'skip'`
  even when the tag is missing.
- Under `githubRelease.perGroup` there is one entry per version group, the followed group
  (`githubRelease.latest`) first; with several groups and no `latest` naming one of them, the
  plan is one `'error'` entry. Each entry's version is the highest of its members'. A group
  whose members would be tagged under several names is `'error'`. A group whose tag is missing
  is `'skip'`; when every group's tag is missing, the plan is one `'error'` entry.

Problems are reported as `'error'` entries, not thrown.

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

[`Options`](../namespaces/GithubReleaseService/interfaces/Options.md)

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/GithubReleaseService/interfaces/Deps.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/GithubReleaseService/interfaces/Entry.md)[]\>

#### Example

```ts
const service = app.getService('githubRelease');
const plan = await service.getPlan({ ignoreDirty: false });
if (plan.some(e => e.status === 'publish')) await service.applyPlan(plan);
```
