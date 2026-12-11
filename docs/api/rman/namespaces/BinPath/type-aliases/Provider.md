[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / Provider

# Provider

```ts
type Provider = (cwd) => string[];
```

Absolute directories to put **ahead of** the inherited PATH, for a command run in `cwd`.
 Return them most-specific-first; the core concatenates providers without reordering.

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

`cwd`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`[]
