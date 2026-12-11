[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / registerCommand

# registerCommand()

```ts
function registerCommand<M>(def): (app) => M;
```

Registers a command and hands the register function straight back.

**It returns the function, not the command's config, and that is the point.** The function has
not run yet - it runs during init, once there is a `Repository` - so at registration time no
config object exists to return. Declaring one anyway is what made the old body
(`return def['config']`) uncompilable: `def` is a function, and `config` belongs to what it
*returns*.

Nothing is lost by being honest, because the metadata type rides along on the return type:
`ReturnType<typeof someCommand>` is the `CommandMetadata`, and `CommandConfigFromMetadata` maps
it to the config object the command contributes. A phantom property carrying the config type was
tried and is unnecessary for exactly this reason - and it would not have survived being stored in
`commandRegistry`, whose element type erases it.

**`M` is inferred from the metadata rather than from the function, so that the same position can
check it.** With the plainer `<T extends CommandRegisterFunction>(def: T)`, `T` is inferred from
the literal itself, so the constraint is a subtype check - and a subtype check does no
excess-property checking. Measured: `anotherBogusTopLevelKey: true` and a `totallyBogusKey`
inside an option both compiled silently, which is how `cliName` and `examples` went unnoticed in
`version.command.ts`. `M & ValidMeta<M>` keeps the bare `M` as the inference site and puts the
check beside it, so a misspelled key now errors on its own line and names itself.

**A command's `command` string needs `as const`** for the config key to be derivable from it
(`'version [bump]' as const` → `'version'`). `type: 'string'` survives inference on its own,
since `yargs.Options['type']` is a union of literals and a union suppresses widening; `command`
is a plain `string`, so it widens without the assertion. Spelling it as the template literal type of `string` does not
help - measured; that trick only applies where the constraint sits on the generic parameter.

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
