[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / ArgsOf

# ArgsOf\<C, Cmd\>

```ts
type ArgsOf<C, Cmd> = { [K in keyof C]?: OptionValue<C[K]> } & { [K in RequiredPositionalsOf<Cmd>]: PositionalValue<Cmd, K> } & { [K in Exclude<PositionalsOf<Cmd>, RequiredPositionalsOf<Cmd>>]?: PositionalValue<Cmd, K> } & GlobalArgs;
```

`argv` as a command's own declarations describe it - every option by its config key, every
positional the command string names, plus yargs' own two.

Write it as an explicit annotation on the handler, with the declarations hoisted out of the
metadata literal:

```ts
const COMMAND = 'version [bump]' as const;
const config = { ... } satisfies Record<string, RmanConfig.CommandOption>;

handler: (args: RmanConfig.ArgsOf<typeof config, typeof COMMAND>) => { ... }
```

A `<required>` positional is a required key; every other positional and every option is
optional, including an option with a `default:`.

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

<a id="type-parameter-c"></a> `C`

</td>
</tr>
<tr>
<td>

<a id="type-parameter-cmd"></a> `Cmd` *extends* `string`

</td>
</tr>
</tbody>
</table>
