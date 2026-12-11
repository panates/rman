[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandConfigFromMetadata

# CommandConfigFromMetadata\<T\>

```ts
type CommandConfigFromMetadata<T> = T["config"] extends infer C ? C extends Record<string, CommandOption> ? { [K in keyof ConfigOnly<C>]?: ConfigValue<OptionValue<ConfigOnly<C>[K]>> } : object : object;
```

The config object a command's `config` declaration describes - `{ type: 'string' }` becomes
`string`, `{ type: 'string', array: true }` becomes `string[]`.

**The literal survives inference, which is the whole reason this works.** `{ type: 'string' }`
would normally widen to `string`, but `yargs.Options['type']` is a union of string literals and
the generic's constraint types the object literal contextually - so `ReturnType<T>` still holds
`'string'` by the time this maps over it. Measured, with negative controls: reading a mapped
value as the wrong type errors, and so does naming an option that was not declared.

`choices` narrows further, and is the one place the caller has to help: an array literal widens
to `string[]` on its own, so `choices: ['a', 'b'] as const` is what yields `'a' | 'b'`. Without
the assertion it falls back to the declared `type`.

**Every one of them is a `ConfigValue`, and that needs no per-key judgement.** An option
declares a `type` yargs can parse, so what it contributes to `.rmanrc` is by construction a
*value* - never a step, which is why steps arrive through `Extra` instead and have to be decided
one at a time. So the whole derived half widens here, in one place, and a config author may
write `changelog: { filePath: ({ vars }) => ... }` for any of them. `Resolved` takes it back off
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
