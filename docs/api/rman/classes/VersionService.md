[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionService

# VersionService

Applying a version plan: the writes. Every manifest edit, dependency-range refresh, stamp,
commit and tag lives here; **what** to write is `VersionPlanService`'s answer.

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
