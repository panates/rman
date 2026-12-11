[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / raiseKeptFloors

# raiseKeptFloors()

```ts
function raiseKeptFloors(pkg, bumped): void;
```

Raises the lower bound of each of `pkg`'s ranges on an in-repo dependency to the version that
dependency now has - `bumped`'s for one this run moves, its own otherwise. Upper bounds stay;
a range that does not accept the version is moved to its shape's next window instead
(`^1.1.4` → `^2.0.0`). What `.rmanrc "version.dependentRanges": keep` does for a package
released for changes of its own, in place of `Manifest.updateDependencyVersions`.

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
