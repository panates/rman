[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ScopedVars

# ScopedVars

The one key every nested config node may carry: `vars` scoping that node's subtree - a fresh copy
per level, merged per key over the level above. See `ConfigInterpolator._withScopedVars` in
`core/config/config-interpolator.ts` for what it does at resolution time.

**Every nested options interface has to carry this**, and a hand-written one had to remember to -
which is the cost of the runtime rule being general (any object node scopes) while a type can only
say it one interface at a time. TypeScript has no way to state "and every object below this may
also carry `vars`" without a recursive remap that would wreck the error messages. A command's
contributed block gets it from `RmanConfig.ConfigBlock` and cannot forget.

## Extended by

- [`RunScriptOptions`](../namespaces/RmanConfig/interfaces/RunScriptOptions.md)
- [`NpmPublishOptions`](../namespaces/RmanNodeConfig/interfaces/NpmPublishOptions.md)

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
