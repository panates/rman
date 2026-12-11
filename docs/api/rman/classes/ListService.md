[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ListService

# ListService

Lists the repository's packages, each with its version, location, release group, change status
and publish targets. Reach it with `app.getService('list')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new ListService(app): ListService;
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

`ListService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### getPackages()

```ts
getPackages(options?): Promise<Item[]>;
```

`list`: every package in the repository (or, with `changed`/`changedSince`, only the ones that
have actually changed), each with its version, location, private flag, and change status
relative to upstream. Pure data - no console output; `rman list`'s own command decides how to
present it (table, JSON, parseable, names only, or a dependency graph).

A package that its own `.rmanrc "skip"` excludes is still listed. Rows come in discovery order,
or dependencies first with `toposort`. With `includeRoot` in a monorepo, the root package is the
first row and no filter removes it.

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

[`Options`](../namespaces/ListService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Item`](../namespaces/ListService/interfaces/Item.md)[]\>

#### Throws

Error when `platform` names a platform no package belongs to.

#### Throws

Error when `toposort` is set and the packages form a dependency cycle.

#### Throws

Error when `changedSince` is not a commit git can diff against.

#### Example

```ts
const items = await app.getService('list').getPackages({ toposort: true });
const graph = Object.fromEntries(items.map(i => [i.name, i.dependencies]));
```
