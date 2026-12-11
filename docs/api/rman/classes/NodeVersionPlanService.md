[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / NodeVersionPlanService

# NodeVersionPlanService

How a release is planned for an npm repository: npm's answers to the two decisions
`VersionPlanService` leaves abstract, `detectBoundary` and `cascade`.

Registered through the plugin's `versionPlanner`, so `rman version` works in a
repository that registered the `node` built-in and say what is missing in one that did not.

## Extends

- [`VersionPlanService`](VersionPlanService.md)

## Constructors

### Constructor

```ts
new NodeVersionPlanService(): NodeVersionPlanService;
```

#### Returns

`NodeVersionPlanService`

#### Inherited from

[`VersionPlanService`](VersionPlanService.md).[`constructor`](VersionPlanService.md#constructor)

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
is the only thing that changed for it. Whether that re-triggers its own group's cascade is
`cascade`'s answer for that smallest bump (`'dependents'` under npm, so its own in-group
dependents move with it), and it can
itself ripple into a third group, and so on, until nothing new is affected - see
`rippleCrossGroup`.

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

#### Inherited from

[`VersionPlanService`](VersionPlanService.md).[`getPlan`](VersionPlanService.md#getplan)
