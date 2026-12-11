[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / skipReason

# skipReason()

```ts
function skipReason(pkg, contentsOverride?): string | undefined;
```

Why the npm target leaves `pkg` alone, from its manifest alone - `'private package'`, or
`undefined` when it would be published. `rman list` asks this to grey a package out.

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

`contentsOverride?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
