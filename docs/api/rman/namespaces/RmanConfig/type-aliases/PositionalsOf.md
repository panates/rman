[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / PositionalsOf

# PositionalsOf\<C\>

```ts
type PositionalsOf<C> = C extends `${string}<${infer N}>${infer Rest}` ? StripDots<N> | PositionalsOf<Rest> : C extends `${string}[${infer N}]${infer Rest}` ? StripDots<N> | PositionalsOf<Rest> : never;
```

The names a command string declares as positionals: `'run <script> [args..]'` is
`'script' | 'args'`.

Handles all four spellings - `<required>`, `[optional]`, `[variadic..]` and `[three...]`; the
dots are not part of the name.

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

<a id="type-parameter-c"></a> `C` *extends* `string`

</td>
</tr>
</tbody>
</table>
