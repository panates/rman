[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ScopedVars

# ScopedVars

The one key every nested config node may carry: `vars` scoping that node's subtree - a fresh copy
per level, merged per key over the level above. See `ConfigInterpolator._withScopedVars` in
`core/config/config-interpolator.ts` for what it does at resolution time.

The levels, outermost first: the top-level `vars`, then each object on the way down to the
value - `run.vars`, then `run.build.vars`. The closest level wins per key, so redeclaring one
var keeps the rest. A level's own block is resolved against the level above it. Nothing a level
declares reaches the level above or a sibling.

A hand-written nested options interface extends this; a command's contributed block gets it
from `RmanConfig.ConfigBlock`.

## Extended by

- [`RunScriptOptions`](../namespaces/RmanConfig/interfaces/RunScriptOptions.md)
- [`NpmPublishOptions`](../namespaces/RmanNodeConfig/interfaces/NpmPublishOptions.md)
- [`CloudflarePublishOptions`](CloudflarePublishOptions.md)
- [`DockerPublishOptions`](DockerPublishOptions.md)
- [`SpmPublishOptions`](SpmPublishOptions.md)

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

<a id="property-vars"></a> `vars?`

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
</tbody>
</table>
