[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionPlanService

# VersionPlanService

Question A, computed and nothing else: **which packages have changed since their last release,
and what version would each get.** Reads git, the packages' current versions and `.rmanrc`;
writes nothing, touches no manifest, makes no commit. `VersionService.applyPlan` does the writes.

**Abstract** - a repository gets its planner from its platform (the `node` built-in's
`NodeVersionPlanService` for a Node repository); reach it with
`VersionPlanService.getPlanner(app)`. `getPlan` is a template over `protected` pieces; a
technology it does not fit overrides it outright and keeps the pieces it still wants.

The two abstract members are the ones a plugin must answer. They are asked of each package's own
platform planner (`Platform.versionPlanner`), falling back to the instance running `getPlan`;
that instance (`app.versionPlanner`, the last one registered) only orchestrates - groups, the
reading of commits, the cross-group ripple and the root's release identity. A group whose members'
planners answer `cascade` differently takes the widest answer.

- **`detectBoundary`** - since when is a package unreleased. Git tags are the usual answer and
  `ChangeHashService.detect` is exported for it; which registry to fall back to when a package
  has no tag yet is the plugin's choice.
- **`cascade`** - which of a group's other members a bump of a given size has to reach, named in
  the scheme's own `bumpNames`. The `node` built-in reaches a patch's and a minor's in-group
  dependents and a major's whole group (see `NodeVersionPlanService.cascade`).

## Extended by

- [`NodeVersionPlanService`](NodeVersionPlanService.md)

## Constructors

### Constructor

```ts
new VersionPlanService(): VersionPlanService;
```

#### Returns

`VersionPlanService`

## Methods

### getPlan()

```ts
getPlan(repository, options?): Promise<Entry[]>;
```

Computes what a version bump *would* do, across every package `.rmanrc group` puts together -
never writes anything (no manifest edits, no git commits/tags) and safe to call any time,
including as the "preview" a bare `rman version` (no bump given) stops at.

Packages are partitioned into groups by their resolved `group` value (cascaded): `true`
(the default) puts every such package into one implicit repo-wide group; a string joins
exactly the other packages sharing that same string, regardless of the repo's default; `false`
makes a package its own solo group. Each group's "current version" is always the highest
version currently found among its own members (never persisted anywhere) - see
`resolveGroupKey`.

Within a group, a member with real commits since its own last release (or an explicit `bump`)
contributes a bump; the group takes the largest of them (`VersionScheme.highestBump`) and its
new version is the current one advanced by that. Which members actually receive it is
`cascade`'s answer, applied by `computeGroupPlan`.

Across groups: a package depending on another group's bumped package always gets its scheme's
**smallest** bump of its own (never inheriting the source's) - the dependency reference itself
is the only thing that changed for it. That bump does not cascade inside the receiving group:
its in-group dependents stay where they are. It can ripple on into a third group, and so on,
until nothing new is affected - see `rippleCrossGroup`.

A monorepo's root package is never a real member of any group (it's never published on its
own) - it gets one trailing entry instead, carrying the repository's own release identity: the
single group's version when there is one, a calendar version once there are several - see
`buildRootEntry`.

"Since its own last release" is `detectBoundary`'s answer.

More rules a caller may meet:

- **An exact version** in `options.bump` becomes the new version of every group with an
  eligible package, changed or not. Commits are not read and the registry is not asked.
- **The registry is a floor.** When something bumps, each package's published versions are
  read (`publishedVersions`). A computed version that is not above the highest one on the same
  line is planned past it instead, and the reason says so:
  `registry has 1.0.0, so 1.0.0 -> 2.0.0`. Releases always count; prereleases count only under
  the `preid` being planned.
- **A `Release-As: <bump>` footer** sets that commit's bump, when the scheme knows the word. A
  commit with such a footer that touches no package counts for every package.
- **`.rmanrc "version.cascade"`** can widen how far a bump reaches inside a group, never narrow
  it.
- **A package with uncommitted changes** is `'error'` (with the `to` it would get), or `'skip'`
  under `options.ignoreDirty`.
- **The number of version lines is counted repo-wide**, whatever `scope` this run has. It decides
  whether a monorepo root takes a calendar version.
- **Under `githubRelease.perGroup`** the root follows the version of the group
  `githubRelease.latest` names, and is `'no-change'` when only another group moves.

Entries come in the order of the selected packages, with the monorepo root's entry last.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`repository`

</td>
<td>

[`Repository`](Repository.md)

</td>
<td>

The repository to plan for.

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/VersionPlanService/interfaces/Options.md)

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/VersionPlanService/interfaces/Entry.md)[]\>

#### Throws

Error when `options.bump` is neither one of the root scheme's bump names nor a version
it recognizes.

#### Throws

Error when a group's members declare different `version.preid` values, or use
different version schemes.

#### Throws

Error when a registry cannot be read while something bumps.

#### Throws

Error when `options.platform` names a platform no package belongs to.

#### Example

```ts
const planner = VersionPlanService.getPlanner(app);
const plan = await planner.getPlan(repository, { bump: 'minor', preid: 'beta' });
for (const e of plan) console.log(e.package.name, e.status, e.from, e.to ?? '');
```
