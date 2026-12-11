[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / copyAssets

# copyAssets()

```ts
function copyAssets(options): Promise<string[]>;
```

Copies the files under a tsconfig's `rootDir` that match `patterns` into its `outDir`, keeping
their place in the tree - `src/i18n/tr.json` lands at `build/i18n/tr.json`, where the compiled
code that reads it expects to find it. Returns the files it wrote, absolute.

`tsc` emits none of them: it compiles sources, and a `.json` reaches the output only when code
imports it under `resolveJsonModule`. A file read at run time - a translation, an XML template, a
fixture - is left behind, and the built package fails on a path that exists only in `src`.

A tsconfig with no `outDir` compiles beside its sources, so there is nothing to copy and nothing
is. `node_modules`, the output directory itself, `tsconfig*.json`, `package.json` and
`package-lock.json` are never copied.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`options`

</td>
<td>

[`CopyAssetsOptions`](../interfaces/CopyAssetsOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`string`[]\>
