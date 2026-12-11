[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / Settings

# Settings

One package's settings, once the command line has been laid over its config.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-minage"></a> `minAge`

</td>
<td>

`number`

</td>
<td>

Days a version must have been published before it is offered; fractions allowed. `0` when
 neither `--min-age` nor `deps.minAge` sets it - an updater may then apply an ecosystem
 policy of its own (the `node` one, in a pnpm repository, reads pnpm's `minimumReleaseAge`).

</td>
</tr>
<tr>
<td>

<a id="property-reject"></a> `reject`

</td>
<td>

`string`[]

</td>
<td>

Globs over dependency names to leave alone - `deps.reject` first, then `--reject`. Empty when
 neither sets any.

</td>
</tr>
<tr>
<td>

<a id="property-target"></a> `target`

</td>
<td>

`string`

</td>
<td>

The largest move allowed, as one of the package's version scheme's `bumpNames` - `minor`
 keeps every dependency inside its major.

</td>
</tr>
<tr>
<td>

<a id="property-targets"></a> `targets`

</td>
<td>

`Record`\<`string`, `string`\>

</td>
<td>

`deps.targets`: a dependency-name glob, and the largest move for the names it matches -
 ahead of `target`. Empty when `--target` was given, which overrides both.

</td>
</tr>
<tr>
<td>

<a id="property-types"></a> `types?`

</td>
<td>

`string`[]

</td>
<td>

The dependency kinds to look at, in the ecosystem's own words - `undefined` is every one.

</td>
</tr>
</tbody>
</table>
