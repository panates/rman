[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / DependencyUpdater

# DependencyUpdater

**How one technology answers "are this package's dependencies current, and what may they move
to"** - the half of `rman deps` that is an ecosystem's.

The command owns the repository's half: which packages are asked, printing the plan, `--json`,
writing only under `--upgrade`, and undoing the writes when `verify` refuses them.

## Methods

### applyPlan()

```ts
applyPlan(ctx, plan): Promise<Applied>;
```

Writes every `'update'` entry of `plan` to its manifest, and returns how to take that back.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/DependencyUpdater/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`plan`

</td>
<td>

readonly [`Entry`](../namespaces/DependencyUpdater/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Applied`](../namespaces/DependencyUpdater/interfaces/Applied.md)\>

***

### blame()?

```ts
blame?(refusal, plan): Blame[];
```

The `'update'` entries of `plan` that `refusal` - what `verify` returned - is about, each with
the reason to show for it. The command holds those back and tries the rest again; an empty
answer, or none at all, puts every write back.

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

`refusal`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`plan`

</td>
<td>

readonly [`Entry`](../namespaces/DependencyUpdater/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

[`Blame`](../namespaces/DependencyUpdater/interfaces/Blame.md)[]

***

### getPlan()

```ts
getPlan(ctx, packages): Promise<Entry[]>;
```

What each dependency of `packages` would move to - never writes.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/DependencyUpdater/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`packages`

</td>
<td>

readonly [`Package`](../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/DependencyUpdater/interfaces/Entry.md)[]\>

***

### refresh()?

```ts
refresh?(ctx, names): Promise<string[]>;
```

Under `--upgrade`, once the manifests are written and verified: brings the installed copies of
`names` up to what their declared ranges already take, without changing a manifest, and returns
the files it wrote (a lockfile). Throws when the package manager fails.

Omit it when the ecosystem cannot do that; those entries are then listed and left as they are.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/DependencyUpdater/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`names`

</td>
<td>

readonly `string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### verify()?

```ts
verify?(ctx, packages): Promise<string | undefined>;
```

Asks the ecosystem's own resolver whether the manifests as they now stand can be installed,
once `applyPlan` has written them. Returns why not, or `undefined` when they can.

Omit it when the ecosystem has no resolver to ask; the plan's own checks then stand alone.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/DependencyUpdater/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`packages`

</td>
<td>

readonly [`Package`](../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>
