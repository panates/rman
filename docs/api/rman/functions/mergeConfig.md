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

Key by key, in `source`'s order:

- `null` or `undefined` is skipped - the value underneath stands. There is no way to unset a key.
- `plugins`, `platforms`, `commands` and `publishTargets` append to what `target` holds, a
  single entry counting as a one-element list. Duplicates are dropped by identity (`===`), the
  first one kept. A string entry is a glob and is resolved against the directory of `origin`,
  unless it looks like a package name; no `origin`, no change.
- A plain object merges into `target`'s object under the same key, replacing anything there
  that is not a plain object.
- Anything else - a list included - replaces. A list is copied, never appended to.

```yaml
# the root says   before: "rm ./build"
# a package says  before: "${{ [...value, 'rm ./cache'] }}"
# it resolves to   before: ["rm ./build", "rm ./cache"]
```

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

the layer underneath, changed in place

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

the closer layer, read only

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

the file `source` was read from, recorded per key; omit it when merging a value
  you built rather than read

</td>
</tr>
</tbody>
</table>

## Returns

`Record`\<`string`, `any`\>

`target`

## Throws

Error when a key in `source` starts with `+` (`+before`) - the retired append prefix. The
  message names the key and what to write instead.
