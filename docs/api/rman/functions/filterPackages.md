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
whatever it left. `deps`/`dependents` then each independently expand *that* matched set along
`Package.dependencies` (already the full transitive closure - see
`Repository`'s own `_updateDependencies`) and their results are unioned in - so
`--deps --dependents` together never re-expands one direction's additions through the other,
which would otherwise tend to blow up toward "the whole repository" for any reasonably-connected
graph.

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

Whether each package's own `.rmanrc "skip"` applies. Default `true`: every command that *acts*
on packages honours it, which is the point of one standing "leave this package alone" instead
of a separate `skip` invented per command.

`list` passes `false` - an inventory that hides part of the repository is answering a different
question than the one asked. That is the only caller that does, and it is the test for whether a
new command should: does it *do* something to the packages, or does it *report* on them?

</td>
</tr>
</tbody>
</table>

## Returns

[`Package`](../classes/Package.md)[]
