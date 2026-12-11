[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionService

# VersionService

Applying a version plan: the writes. Every manifest edit, dependency-range refresh, stamp,
commit and tag lives here; **what** to write is `VersionPlanService`'s answer. Reach it with
`app.getService('version')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new VersionService(app): VersionService;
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

`VersionService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### applyPlan()

```ts
applyPlan(plan, options?): Promise<ApplyResult>;
```

Writes every `'bump'` entry's new version into its own manifest (and refreshes any other bumped
package's dependency range on it), runs that package's own version-lifecycle hooks or its
`.rmanrc version.before`/`.exec`/`.after` around the write, then commits and tags **once per
group**. Pushes only when `options.push` is set - same as a plain `npm version`, this never
reaches the network on its own otherwise.

Only `'bump'` entries are written. A monorepo root's entry is not a release: its version is
written and committed alone, with no package in the commit.

**`'error'` entries are not checked.** A plan with one is still applied for every `'bump'`
entry, which releases part of the repository. Refuse such a plan before calling this, as
`rman version` does.

For each bumped package, in this order: the `before` hook; the new version and the sibling
ranges in the manifest; the `exec` hook; the manifest saved; the Dockerfile
`org.opencontainers.image.version` label and the `.rmanrc "version.stamp"` files rewritten; the
`after` hook.

Then the commits, in this order:

1. In a monorepo whose root version moved, `chore: sync root version to <version>` with the root
   manifest (and the root's changelog when no group commit carries it).
2. One commit per group, holding the group's manifests, the files stamped for them and, with
   `options.changelog`, their changelog files. Each commit gets the group's tags; a tag that
   already exists is kept and reported with `created: false`.
3. The repository release tag, last, so it sits on HEAD. On a calendar root version it is always
   a new tag. On a semver one it is added only when no group tag already has that name. There is
   none under `githubRelease.perGroup`.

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

[`Entry`](../namespaces/VersionPlanService/interfaces/Entry.md)[]

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`ApplyOptions`](../namespaces/VersionService/interfaces/ApplyOptions.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`ApplyResult`](../namespaces/VersionService/interfaces/ApplyResult.md)\>

What was written, committed, tagged and pushed.

#### Throws

Error before anything is written when a `version.stamp` file exists but holds no
version its ecosystem can rewrite, unless the entry is `optional`.

#### Throws

Error when the calendar release tag already exists (a second release in the same
minute).

#### Throws

Error when a hook, `git commit` or `git tag` fails. Files written so far stay on disk.

#### Throws

Error when the push fails. Nothing was pushed then; the message lists the local commits
and tags and the command to push them.

#### Example

```ts
const plan = await VersionPlanService.getPlanner(app).getPlan(repository);
if (plan.some(e => e.status === 'error')) throw new Error('The version plan has errors');
const result = await app.getService('version').applyPlan(plan, { changelog: true });
console.log(result.tags.map(t => t.name));
```
