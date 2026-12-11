[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ParsedWorkspaceRange

# ParsedWorkspaceRange

The `"workspace:"` dependency protocol - pnpm/yarn's spelling for "this dependency is a sibling in
this repository", which npm's own workspaces understand too.

**The `node` built-in's, because it is a statement about a `package.json` dependency field.** It sat in
rman's core with a comment admitting it was only there because `publish` needed it from out here -
and now `publish`, the manifest provider and the dependency-range rewrite all live in this
package, so nothing in the core ever looked at it.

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
