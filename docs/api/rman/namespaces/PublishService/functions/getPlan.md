[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / getPlan

# getPlan()

```ts
function getPlan(
   repository, 
   options?, 
   deps?
): Promise<Entry[]>;
```

Computes what `publish` would do for every non-private package, in topological order. It
queries the registry but publishes nothing, so it is safe to call at any time.

- **Private** is decided from the manifest that would be published: from a build directory,
  the one `publish` derives (`private` only when the source has it and no `publishConfig`); in
  place, the source's own. A build directory that is missing or holds only a `package.json` is
  `'error'`.
- The **dist-tag** is settled next (`distTagFor`); `'error'` when none can be derived.
- **Uncommitted changes** are `'error'`, which aborts the plan, unless `options.ignoreDirty`
  makes them `'skip'`.
- Then the **registry** decides: the local version among the published `versions` is
  `'up-to-date'`, anything else (never published included) is `'publish'`, and a lookup that
  got no answer is `'error'`.

A monorepo's root package is never a candidate; in a single-package repository the root is the
package.

## Parameters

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

[`Repository`](../../../classes/Repository.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../interfaces/Options.md)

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

[`Deps`](../interfaces/Deps.md)

</td>
<td>

Test seams. Leave empty to ask the real registry.

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`Entry`](../interfaces/Entry.md)[]\>

One entry per package the filters keep, in topological order.
