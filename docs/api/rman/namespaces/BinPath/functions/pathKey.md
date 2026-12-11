[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / pathKey

# pathKey()

```ts
function pathKey(options?): string;
```

The name of the PATH variable in `env` - `PATH` everywhere but Windows, where the environment
is case-insensitive and the key can genuinely arrive as `Path`. The existing key is returned,
so a caller writing PATH does not add a second one.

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

`options?`

</td>
<td>

\{ `env?`: [`ProcessEnv`](../type-aliases/ProcessEnv.md); `platform?`: `string`; \}

</td>
</tr>
<tr>
<td>

`options.env?`

</td>
<td>

[`ProcessEnv`](../type-aliases/ProcessEnv.md)

</td>
</tr>
<tr>
<td>

`options.platform?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
