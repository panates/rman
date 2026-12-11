[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandContribution

# CommandContribution\<T, Extra\>

```ts
type CommandContribution<T, Extra> = string extends ConfigKeyOf<T> ? object : Nest<ConfigKeyOf<T>, ConfigBlock<CommandConfigFromMetadata<T> & Extra>>;
```

What the command adds to `RmanConfig`: its config options, under the key they live at -
`{ version: { changelog: boolean } }`, or `{ run: { build: { exec: string } } }` for a dotted
`configKey`.

**`Extra` is for what an option cannot describe**, and only that - a shape such as
`{ file: string; constant?: string }` or "a shell command or a function". `version.stamp` and
`version.before`/`.exec`/`.after` arrive through `Extra`, hand-written beside the command.

A command contributes its key *whole*: the derived half intersected with `Extra`.

**`run` is the one command this cannot describe** - `run.<script>.*` is keyed by script name.
Its contribution stays hand-written in `RmanConfig`.

A key that is not a literal (a missing `as const` on `command` or `configKey`) yields a
`__configKeyMustBeALiteral` property that fails at the augmentation and says what to add.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
<th align="left">Default type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-t"></a> `T` *extends* [`CommandMetadata`](CommandMetadata.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="type-parameter-extra"></a> `Extra`

</td>
<td>

`object`

</td>
</tr>
</tbody>
</table>
