[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / ArgsOf

# ArgsOf\<C, Cmd\>

```ts
type ArgsOf<C, Cmd> = { [K in keyof C]?: OptionValue<C[K]> } & { [K in RequiredPositionalsOf<Cmd>]: PositionalValue<Cmd, K> } & { [K in Exclude<PositionalsOf<Cmd>, RequiredPositionalsOf<Cmd>>]?: PositionalValue<Cmd, K> } & GlobalArgs;
```

`argv` as a command's own declarations describe it - every option by its config key, every
positional the command string names, plus yargs' own two.

**It is written as an explicit annotation on the handler, not inferred**, and that is a
measured limitation rather than a preference. Inferring it from the sibling `config` works on
its own, but not beside the `M & ValidMeta<M>` check: `M` is inferred from the whole literal,
`handler` is part of that literal, so `ArgsOf<M>` is circular and resolves to
`ArgsOf<CommandMetadata>` - every option "does not exist". Splitting the inference sites gets
the names back and loses the values instead, because `M` and `C` then infer from the same
`config` property and the literals widen, so every option arrives as `unknown`.

So the declarations are hoisted out of the literal and the handler is annotated:

```ts
const COMMAND = 'version [bump]' as const;
const config = { ... } satisfies Record<string, RmanConfig.CommandOption>;

handler: (args: RmanConfig.ArgsOf<typeof config, typeof COMMAND>) => { ... }
```

Two lines, and in exchange the typo checking stays and a renamed option can no longer survive
silently in the handler behind an `as`.

**A `<required>` positional is required here too, and that is the one thing argv genuinely
guarantees.** yargs refuses the call before the handler runs - measured on both commands that
declare one: `rman run` and `rman import` each exit 1 with
`Not enough non-option arguments: got 0, need at least 1`. Typed optional, the two handlers had
to say so themselves (`args.script as string`, `args.path!`), and an `as` in a handler is
exactly what declaring commands exists to remove - it is also how a renamed positional would
survive silently. The rule is purely syntactic (`<x>` vs `[x]`), so it needs nothing but the
command string, which is already the only place that says whether a positional is variadic.

**What had made everything optional was not a judgement about argv - it was `handler`'s own
parameter type**, which is where that story is written down. Worth knowing before adding a
required key here: the constraint was three types away from the one that looked responsible.
The claim and the parsing are pinned together in `cli.spec.ts` ("cli: a required positional"),
since a type asserting a key is present is only honest while yargs refuses the call without it.

**Every option stays optional, `default:` included, and that asymmetry is deliberate.**
Narrowing on `default` needs *two* conditions, not one: the default must be present **and**
`target !== 'config'`, because `toYargsCommand` never registers a `target: 'config'` option, so
yargs never applies its default and the key is simply absent from argv. Written with the one
obvious condition the type would claim a key is present where the runtime has `undefined` -
failing in the direction that crashes. The gain does not pay for that risk yet: rman declares
exactly **one** real option default (`config --json`), read as `if (args.json)`, so `undefined`
and `false` already behave alike. The day a contributed command wants it, both conditions are
written down here. `demandOption` would take the same pair of conditions and no declared
command uses it - the only mention in the tree is a `CustomCommand`'s hand-written `builder`,
which does not go through `ArgsOf` at all.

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
