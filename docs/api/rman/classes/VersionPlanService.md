[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionPlanService

# VersionPlanService

Question A, computed and nothing else: **which packages have changed since their last release,
and what version would each get.** Reads git, the packages' current versions and `.rmanrc`;
writes nothing, touches no manifest, makes no commit. `VersionService.applyPlan` does the writes.

**Abstract** - a repository gets its planner from its platform (the `node` built-in's
`NodeVersionPlanService` for a Node repository). `getPlan` is a template over `protected` pieces;
a technology it does not fit overrides it outright and keeps the pieces it still wants.

The two abstract members are the ones a plugin must answer:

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

`repository`

</td>
<td>

[`Repository`](Repository.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/VersionPlanService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/VersionPlanService/interfaces/Entry.md)[]\>
