[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / stampVersion

# stampVersion()

```ts
function stampVersion(
   pkg, 
   file, 
   content, 
   version, 
   options?
): string | undefined;
```

Rewrites a hard-coded version in `content` through `pkg`'s own ecosystem - see
`ManifestProvider.stampVersion`.

`undefined` covers three cases the caller has to tell apart from each other, and cannot: no
provider claimed the package, the provider has no opinion about stamping, or it looked and found
nothing to change. All three mean "this file was not stamped", which is what `version` reports.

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
<tr>
<td>

`file`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`content`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `constant?`: `string`; \}

</td>
</tr>
<tr>
<td>

`options.constant?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
