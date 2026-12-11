[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / getConfig

# getConfig()

```ts
function getConfig(pkg, script): Record<string, unknown>;
```

The package's resolved `.rmanrc "run.<script>"` block. A bare value (a string, a function or a
list) is returned as `{ exec: value }`. Returns `{}` when the package configures nothing for
`script`.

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

`script`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`Record`\<`string`, `unknown`\>
