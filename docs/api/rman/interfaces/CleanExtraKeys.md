[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CleanExtraKeys

# CleanExtraKeys

The rest of `clean.*` - the two keys an option cannot describe.

`include`/`exclude` are each **a glob or a list of them**, and a `CommandOption` says one or the
other: `type: 'string'` is a string, `array: true` beside it is a `string[]`. Neither is the
union, and the union is what a config author actually writes (`include: 'build'` as often as
`include: ['build', '*.tsbuildinfo']`). So they are written out and intersected in, which is what
`Extra` is for - `skip` above is an ordinary option and is derived like everything else.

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

<a id="property-exclude"></a> `exclude?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string` \| `string`[]\>

</td>
<td>

Globs to keep, applied after `include`.

</td>
</tr>
<tr>
<td>

<a id="property-include"></a> `include?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string` \| `string`[]\>

</td>
<td>

Extra files and directories to remove, beyond TypeScript's own output - globs relative to
 each package's own directory. Per-package cascaded: the `clean` block merges key by key with
 the one above it, and a package's own `include` list replaces the inherited one (write
 `${{ [...value, 'x'] }}` to add to it). Default: none.

</td>
</tr>
</tbody>
</table>
