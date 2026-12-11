[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / registerCommand

# registerCommand()

```ts
function registerCommand<M>(def): (app) => M;
```

Registers one of **rman's own** commands and hands the register function straight back.

It pushes onto [commandRegistry](../variables/commandRegistry.md) when the module is imported, and every CLI run walks
that registry - so a plugin or a repository must not use it, or its command would reach
repositories that never named it. A contributed command uses [declareCommand](declareCommand.md) instead.

The function runs during init, once there is a `Repository`. The metadata type rides on the
return type: `ReturnType<typeof someCommand>` is the `CommandMetadata`, and
`CommandConfigFromMetadata` maps it to the config object the command contributes.

The metadata is checked for excess properties, so a misspelled key errors on its own line.
**The `command` string needs `as const`** for the config key to be derivable from it
(`'version [bump]' as const` → `'version'`).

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
