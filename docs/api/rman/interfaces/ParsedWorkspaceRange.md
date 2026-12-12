[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ParsedWorkspaceRange

# ParsedWorkspaceRange

The `"workspace:"` dependency protocol - pnpm/yarn's spelling for "this dependency is a sibling in
this repository", which npm's own workspaces understand too. What `parseWorkspaceRange` returns
for such a range.

`publish` replaces each such range in the manifest it generates in the build directory, as pnpm
and yarn do in their own `publish`: `workspace:*` becomes the dependency's exact current version,
`workspace:^` / `workspace:~` that operator plus the version, and an explicit range is published
verbatim with the prefix stripped.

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

<a id="property-range"></a> `range?`

</td>
<td>

`string`

</td>
<td>

Only set when `selector === 'explicit'` - the literal range following `"workspace:"`.

</td>
</tr>
<tr>
<td>

<a id="property-selector"></a> `selector`

</td>
<td>

`"*"` \| `"^"` \| `"~"` \| `"explicit"`

</td>
<td>

`'*'`/`'^'`/`'~'` for the bare selector forms; `'explicit'` when the protocol is followed by
 a concrete semver version/range instead (e.g. `"workspace:^1.0.0"`, `"workspace:1.0.0"`).

</td>
</tr>
</tbody>
</table>
