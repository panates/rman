[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / declareCommand

# declareCommand()

```ts
function declareCommand<M>(def): (app) => M;
```

The same declaration, **without** the registration - for a command that must exist only when
something asks for it. A package puts the returned function in its config's `commands`, and
rman calls it once the repository exists.

Type checking is the same as `registerCommand`'s, `as const` on `command` included.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-m"></a> `M` *extends* [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)

</td>
</tr>
</tbody>
</table>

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

`def`

</td>
<td>

(`app`) => `M` & `Exact`\<`M`, [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)\> & `object`

</td>
</tr>
</tbody>
</table>

## Returns

(`app`) => `M`
