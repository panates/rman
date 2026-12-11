[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / SpmPublishService

# SpmPublishService

Publishes packages to the SyncBridge registry through the repository's own `spm`.

**Question B, like every target**: is *this version* on the registry already?
`spm view <name> --json` answers it, as `npm view` does for the npm target - `up-to-date` when
the version is listed, `publish` when it is not, `error` when the lookup itself failed.

Reach it with `app.getService('spmPublish')`. `spm` must be installed in the repository
(`@syncbridge/syncbuild`).

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new SpmPublishService(app): SpmPublishService;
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

`SpmPublishService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### applyPlan()

```ts
applyPlan(plan): Promise<Entry[]>;
```

Publishes every `'publish'` entry with `spm publish --skip-existing`, one package after another,
in the package's own directory. A failure is reported on its entry, and every later entry whose
consumers need the failed package - a dependency, or a peer not marked optional - is marked
`'error'` without being tried.

With no terminal and outside GitHub Actions, spm runs with `--no-wait`: a registry that asks for
approval fails the entry at once.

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

`plan`

</td>
<td>

[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]

</td>
<td>

The entries from [SpmPublishService.getPlan](#getplan). Only `publish` entries are published.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]\>

The plan's entries in the same order. A version spm skipped because the registry has it
becomes `'up-to-date'`; a failed or blocked entry has status `'error'` and the reason.

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

What `publish --target spm` would do. Only packages naming `"spm"` in their own `publish.target`
are candidates; one with a dirty working tree is an `'error'` (or `'skip'` under
`ignoreDirty`), and the rest are asked of the registry.

Access and registry come from `options`, else from the package's `publish.spm`. A failed lookup
is an `'error'` entry, not "not published"; the method does not throw for a package's problem.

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

`options?`

</td>
<td>

[`Options`](../namespaces/SpmPublishService/interfaces/Options.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/SpmPublishService/interfaces/Deps.md)

</td>
<td>

Test seams. Leave empty to ask the registry with `spm view`.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]\>

One entry per candidate package, in topological order.
