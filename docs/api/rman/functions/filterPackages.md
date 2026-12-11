[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / filterPackages

# filterPackages()

```ts
function filterPackages(
   packages, 
   options, 
   applySkip?
): Package[];
```

Narrows `packages` (the full, already-resolved list - toposort order, if any, is preserved)
down to what `options` selects. `scope`/`ignore` match against each package's selector (glob
syntax via `micromatch` - `*`, `**`, `{a,b}`, ...), plus `ROOT_SELECTOR` (`"/"`) for the root
package, which is matched structurally rather than by selector; `ignore` is applied after `scope`, on
whatever it left. `commandPlatforms` and then `platform` narrow by `Package.provider`.
`deps`/`dependents` then each independently expand *that* matched set along
`Package.dependencies` (the full transitive closure) and their results are unioned in - so
`--deps --dependents` together never re-expands one direction's additions through the other.

`platform` values are split on commas and compared case-insensitively, so `['node,cargo']` and
`['Node', 'cargo']` select the same packages. The result keeps the order of `packages`.

A package excluded by its own `.rmanrc "skip"` is dropped **first**, before any of that - so
`--deps` never drags a skipped package back in through a dependency edge.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`packages`

</td>
<td>

[`Package`](../classes/Package.md)[]

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options`

</td>
<td>

[`PackageFilterOptions`](../interfaces/PackageFilterOptions.md)

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`applySkip?`

</td>
<td>

`boolean`

</td>
<td>

`true`

</td>
<td>

Whether each package's own `.rmanrc "skip"` applies. Default `true`. Pass `false` for a command
that reports on packages rather than acting on them, as `list` does.

</td>
</tr>
</tbody>
</table>

## Returns

[`Package`](../classes/Package.md)[]

## Throws

Error when `options.platform` names a platform no package in `packages` belongs to. The
  message lists the platforms the packages do belong to.
