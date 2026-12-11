[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / updateDependencyVersions

# updateDependencyVersions()

```ts
function updateDependencyVersions(pkg, bumped): void;
```

Refreshes `pkg`'s references to the packages in `bumped`, via whichever provider recognizes it.

No provider, or one without an opinion, means nothing to rewrite - a repository whose packages
reference each other by path has nothing here to go stale.

## Parameters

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`bumped`

</td>
<td>

`ReadonlyMap`\<[`Package`](../../../classes/Package.md), `string`\>

</td>
</tr>
</tbody>
</table>

## Returns

`void`
