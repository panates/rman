[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionService

# VersionService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had.

**Only `applyPlan` became a method**, because only it takes a repository. `buildCommitMessage`,
`stampDockerfile`, `stampSourceFiles` and `normalizeScriptValue` take a `Package` or nothing and
stay functions on the namespace below - the same rule that leaves `ChangeHashService` a namespace
entirely.

**Declared before the namespace**, which TypeScript requires: the other order is
`A namespace declaration cannot be located prior to a class with which it is merged`.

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
`.rmanrc version.before`/`.exec`/`.after` around the write - see the `hook` closure below -
then commits and tags **once per group** - so independently-versioned groups each get their own clean commit/tag rather than one entangled
commit spanning unrelated version lines. Pushes only when `options.push` is set - same as a
plain `npm version`, this never reaches the network on its own otherwise.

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
