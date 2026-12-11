[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / GithubReleaseService

# GithubReleaseService

Plans and creates the repository's GitHub Release for the version `version` tagged.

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
