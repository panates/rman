[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / DepsExtraKeys

# DepsExtraKeys

The rest of `deps.*` - what an option cannot describe.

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

<a id="property-targets"></a> `targets?`

</td>
<td>

`Record`\<`string`, `string`\>

</td>
<td>

The largest move for the dependencies a glob matches, ahead of `target` - a package that
releases a major every few weeks, or one that has stayed on `0.x` for years, where a `0.x`
minor counts as a major. The last glob matching a name wins.

**Example**

```json
{ "@types/node": "major", "esbuild": "major" }
```

</td>
</tr>
</tbody>
</table>
