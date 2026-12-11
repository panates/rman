[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ListService

# ListService

Lists the repository's packages, each with its version, location, release group, change status
and publish targets.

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
