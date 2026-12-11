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
One implementation for all of them, so they cannot disagree about what an append means.

Plain keys replace and nested objects merge recursively, as a deep merge always has. The two
things it adds are the contribution keys, which append instead (`ALWAYS_APPEND`), and the record
of what each key held underneath, so a closer layer can derive from it as `value`.

```yaml
# the root says   before: "rm ./build"
# a package says  before: "${{ [...value, 'rm ./cache'] }}"
# it resolves to   before: ["rm ./build", "rm ./cache"]
```

That is the half a shared config cannot live without: a base declaring `before: ["rm ./build"]`
otherwise forces every repository wanting one more step to restate the whole list - which is a
copy of the base, silently frozen at the version it was copied from.

**A `+key` prefix used to mean this and is refused now**, naming the key and what to write
instead - see the check at the top of the loop.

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
