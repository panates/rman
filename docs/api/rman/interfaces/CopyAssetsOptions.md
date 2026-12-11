[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CopyAssetsOptions

# CopyAssetsOptions

Options of [copyAssets](../functions/copyAssets.md).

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

<a id="property-patterns"></a> `patterns?`

</td>
<td>

readonly `string`[]

</td>
<td>

Globs over paths relative to `rootDir`. Default `DEFAULT_ASSET_PATTERNS`.

</td>
</tr>
<tr>
<td>

<a id="property-runbin"></a> `runBin`

</td>
<td>

(`bin`, `argv`, `options?`) => `Promise`\<[`RunBinResult`](RunBinResult.md)\>

</td>
<td>

Runs `tsc` - a function step's own `ctx.runBin`, which already resolves the repository's
 installed copy.

</td>
</tr>
<tr>
<td>

<a id="property-tsconfig"></a> `tsconfig`

</td>
<td>

`string`

</td>
<td>

The tsconfig the build compiles with - its `rootDir` and `outDir` say where the files are and
 where they go. Pass an absolute path: a relative one is resolved from the process directory.

</td>
</tr>
</tbody>
</table>
