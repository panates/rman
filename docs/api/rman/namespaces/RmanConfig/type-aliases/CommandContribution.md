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

**`Extra` is for what an option cannot describe**, and only that. A `CommandOption` says
`type: 'string'` or `type: 'boolean'`; it has no way to say `{ file: string; constant?: string }`
or "a shell command or a function". So `version.stamp` and `version.before`/`.exec`/`.after`
arrive through `Extra`, hand-written beside the command, while `version.commitMessage` and
`version.releaseTagPattern` are ordinary `target: 'config'` options and are derived like the
rest. Reach for `Extra` when the shape genuinely resists, never to avoid declaring an option.

**One key, one declaration - which is what makes `Extra` necessary rather than convenient.**
Interface merging is not a deep merge, so a key that arrives from two places is
`Interface 'RmanConfig' cannot simultaneously extend types ... Named property 'publish' of types ... are not identical`
(measured). A command therefore contributes its key *whole*: the
derived half intersected with the hand-written one, never one half here and the other in some
central interface.

**`run` is the one command this cannot describe**, and it is worth knowing before relying on
this: `run.<script>.*` is keyed by script name, so there is no flat option map to derive from
and `Extra` would be the entire block. Its contribution stays hand-written in `RmanConfig`.

**A widened key is refused rather than used**, because the damage otherwise is not local:
`Nest<string, V>` is an index signature, so a `configKey` that lost its literal (a missing
`as const`) turns `CommandConfigs` into "every string key has this command's shape" and every
other key in `RmanConfig` then fails to satisfy it. Measured, on `github-release`: four errors
pointing at `extends`, `logLevel`, `vars` and `changelog`, none of them anywhere near the
mistake. The named property fails at the augmentation instead, and says what to add.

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
