[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / publishedVersion

# publishedVersion()

```ts
function publishedVersion(pkg): Promise<string | undefined>;
```

What `pkg`'s own ecosystem's registry says its current version is - see
`ManifestProvider.publishedVersion` for the one thing this is for and the one thing it must
never be used for.

`undefined` when the provider has no opinion, which includes every repository that names no
plugin: git tags then answer the boundary question alone.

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`string` \| `undefined`\>
