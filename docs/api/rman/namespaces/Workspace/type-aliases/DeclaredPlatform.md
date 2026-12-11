[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / DeclaredPlatform

# DeclaredPlatform

```ts
type DeclaredPlatform = (dir) => Promise<Platform | undefined>;
```

What a directory's `.rmanrc "platform"` resolves to, when it declares one - `undefined` when
it says nothing, so the walk falls back to the guess.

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

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`Platform`](../../../interfaces/Platform.md) \| `undefined`\>
