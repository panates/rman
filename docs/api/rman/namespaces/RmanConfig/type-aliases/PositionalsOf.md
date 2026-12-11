[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / PositionalsOf

# PositionalsOf\<C\>

```ts
type PositionalsOf<C> = C extends `${string}<${infer N}>${infer Rest}` ? StripDots<N> | PositionalsOf<Rest> : C extends `${string}[${infer N}]${infer Rest}` ? StripDots<N> | PositionalsOf<Rest> : never;
```

The names a command string declares as positionals: `'run <script> [args..]'` is
`'script' | 'args'`.

Handles all four spellings in use - `<required>`, `[optional]`, `[variadic..]`, and the
`[three...]` that `list` writes (yargs' own marker is two dots, so that one is a latent bug
worth fixing separately; the parser tolerates it rather than silently producing a name with a
dot in it).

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
