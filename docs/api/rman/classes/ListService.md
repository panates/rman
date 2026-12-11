[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ListService

# ListService

**A class, and the shape every service follows now.**

`repository` is gone from the signature - it comes from the application, which is what always
made the parameter redundant: every caller had one and passed it, and no caller ever had two.
What a namespace could not do is hold state without holding it *globally*, be subclassed, or be
stubbed without mutating the module; `Service` records the three measured consequences.

**Declared before the namespace below, which is not style.** A namespace merges *into* a class
only when the class comes first - the other order is
`Cannot use namespace 'ListService' as a type`. Merged, `ListService.Options` and
`ListService.Item` still read exactly as they did, so nothing importing a type had to change.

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
