[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / mergeConfig

# mergeConfig()

```ts
function mergeConfig(
   target, 
   source, 
   origin?
): Record<string, any>;
```

Merges `source` onto `target` in place, the way every layer of rman config is combined - a
directory's own file forms, the directory chain, `"[selector]"` blocks, and an `extends` base.

Plain keys replace and nested objects merge recursively. The contribution keys append instead
(`ALWAYS_APPEND`), and what each key held underneath is recorded, so a closer layer can derive
from it as `value`.

```yaml
# the root says   before: "rm ./build"
# a package says  before: "${{ [...value, 'rm ./cache'] }}"
# it resolves to   before: ["rm ./build", "rm ./cache"]
```

A key with a `+` prefix (`+before`) throws, naming the key and what to write instead.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`target`

</td>
<td>

`Record`\<`string`, `any`\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`source`

</td>
<td>

`Record`\<`string`, `any`\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`origin?`

</td>
<td>

`string`

</td>
<td>

The file `source` was read from, recorded per key - see `ORIGINS`. A caller merging a value it
 built rather than read (a selector block already carrying its own origins) passes nothing.

</td>
</tr>
</tbody>
</table>

## Returns

`Record`\<`string`, `any`\>
