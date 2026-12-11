[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / DeclaredPlatform

# DeclaredPlatform

```ts
type DeclaredPlatform = (dir) => Promise<Platform | undefined>;
```

What a directory's `.rmanrc "platform"` resolves to, when it declares one - `undefined` when
it says nothing, so the walk falls back to the guess.

**A callback rather than config knowledge in here**, which keeps this namespace answering one
question. Reading a directory's cascaded config, deciding that a declared name has to be
loaded, and refusing one that cannot be, are all the repository's business; where the packages
are is this one's. `Repository.create` supplies it - and it is also the seam a spec uses to
drive the declaration path without writing a config file.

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
