[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / SpmPublishService

# SpmPublishService

Publishes packages to the SyncBridge registry through the repository's own `spm`.

**Question B, like every target**: is *this version* on the registry already?
`spm view <name> --json` answers it, as `npm view` does for the npm target - `up-to-date` when
the version is listed, `publish` when it is not, `error` when the lookup itself failed.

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

[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]\>

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

What `publish --target spm` would do. Only packages naming `"spm"` in their own `publish.target`
are candidates; one with a dirty working tree is an `'error'` (or `'skip'` under
`ignoreDirty`), and the rest are asked of the registry.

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

[`Options`](../namespaces/SpmPublishService/interfaces/Options.md)

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/SpmPublishService/interfaces/Deps.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/SpmPublishService/interfaces/Entry.md)[]\>
