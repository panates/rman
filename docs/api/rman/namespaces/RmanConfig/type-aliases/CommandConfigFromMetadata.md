[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandConfigFromMetadata

# CommandConfigFromMetadata\<T\>

```ts
type CommandConfigFromMetadata<T> = T["config"] extends infer C ? C extends Record<string, CommandOption> ? { [K in keyof ConfigOnly<C>]?: ConfigValue<OptionValue<ConfigOnly<C>[K]>> } : object : object;
```

The config object a command's `config` declaration describes - `{ type: 'string' }` becomes
`string`, `{ type: 'string', array: true }` becomes `string[]`. Only options with
`target: 'config'` or `'both'` are included.

`choices` narrows further when written `as const`: `choices: ['a', 'b'] as const` yields
`'a' | 'b'`. Without the assertion it falls back to the declared `type`.

**Every one of them is a `ConfigValue`**, so a config author may write
`changelog: { filePath: ({ vars }) => ... }` for any of them. `Resolved` takes it back off
again for the reader.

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

<a id="type-parameter-t"></a> `T` *extends* [`CommandMetadata`](CommandMetadata.md)

</td>
</tr>
</tbody>
</table>
