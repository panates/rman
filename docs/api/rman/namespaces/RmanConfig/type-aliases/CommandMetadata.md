[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandMetadata

# CommandMetadata

```ts
type CommandMetadata = object;
```

## Properties

### aliases?

```ts
aliases?: string[];
```

Other names the command answers to - `list` is also `ls`.

***

### command

```ts
command: string;
```

***

### config?

```ts
config?: Record<string, CommandOption>;
```

The options this command **owns** - the ones it contributes to `RmanConfig`, under
`configKey`. An option a command merely *reads* belongs to whoever declares it; name it in
`configKeys` instead. One key, one owner: two commands declaring the same key differently
would collide silently in the augmentation's intersection.

***

### configKey?

```ts
configKey?: string;
```

Where `config` lands in a `.rmanrc`. Defaults to the first word of `command`, and a dotted
path nests (`'run.build'` → `{ run: { build: ... } }`).

**Needed exactly once across the nine commands today**, which is why it is optional rather
than required: `github-release` writes `githubRelease`, since a config key is camelCase and a
command name is hyphenated. Deriving that with a kebab-to-camel rule was the alternative and
was refused - it is one more rule to remember, and when it goes wrong the key lands somewhere
plausible and nobody notices.

***

### configKeys?

```ts
configKeys?: string[] | ((argv) => string[]);
```

Config subtrees this command reads but does not own - what `--config` should show beside its
own. A function of argv where the answer depends on it (`run <script>` reads `run.<script>`).

`version` is the clearest case: it owns `version.*`, but `group` decides which packages move
together and `changelog.*` is consulted when `--changelog` folds one into the bump commit.
Neither is `version`'s to declare.

***

### describe?

```ts
describe?: string;
```

***

### examples?

```ts
examples?: object[];
```

#### command

```ts
command: string;
```

#### description?

```ts
description?: string;
```

***

### handler

```ts
handler: (argv, context?) => void;
```

Runs the command. Annotate the first parameter with
`ArgsOf<typeof config, typeof COMMAND>`. The second is the
[CommandContext](../../../interfaces/CommandContext.md) - this run's `runBin`, `logger`,
`forEachPackage` and `parallel` - and is **optional**, so a command that does not take it
still satisfies this.

#### Parameters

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

`argv`

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

`context?`

</td>
<td>

[`CommandContext`](../../../interfaces/CommandContext.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### parserConfiguration?

```ts
parserConfiguration?: Partial<yargs.ParserConfigurationOptions>;
```

yargs parser switches this command needs. `exec` is the only one so far and needs two:
`populate--` to keep everything after `--` out of its own options, and
`unknown-options-as-args` so the flags of the command *being run* pass through untouched.

***

### platforms?

```ts
platforms?: string[];
```

The technologies this command is for, by `Platform.name` - `['node']` for `clean` and `ci`,
which only mean anything in an npm package. Absent means **every** platform, which is what a
command that speaks for no one in particular says.

It narrows what the command acts on: in a polyglot repository `rman clean` sweeps the node
packages and leaves the Cargo ones alone, with no `--platform` and no check inside the
command.

***

### positionals?

```ts
positionals?: Record<string, PositionalOption>;
```

The positionals `command` declares, described - `'version [bump]'` names `bump`, this says
what it is. Keyed by name, and **the names are checked against the command string**: a typo
or a positional the command never declared fails on its own key and names the string it was
checked against, which the `.positional('bump', ...)` builder call could never do.

Only the description belongs here. Whether one is required (`<x>`) or variadic (`[x..]`) is
part of the command string, which is the only place it can be, since that is what yargs
parses.

***

### printsDocument?

```ts
printsDocument?: boolean;
```

**This command's stdout *is* its answer, so nothing may be printed around it.** `rman config`
writes a loadable YAML document, `list` a table, `changelog` the notes themselves - a status
line above or below any of them is content the reader did not ask for, and for `config` it
makes the output unloadable.

Everything else gets a line naming the command when it starts and one giving the result and
the elapsed time when it ends (`cli.ts`'s `interceptStatusLines`).

***

### shadowable?

```ts
shadowable?: boolean;
```

**Whether a contributed command may take this name.** `build` and `test` are the only two,
and they are the only two that carry no logic of their own - both are `run <script>` under a
shorter name. A name whose holder has nothing to defend should belong to whoever has the
better answer for it.

Read by `cli.ts`'s `builtInNames`, which is what `assertNoBuiltinShadowing` checks against.
The existing "one registration per name, keeping the last" rule then does the rest, and
announces the override at `--log-level verbose`.

***

### ~~platform?~~

```ts
platform?: string | string[];
```

#### Deprecated

Write `platforms: ['node']`. Applied as `platforms` when that is absent, with a
warning on stderr each time the command runs.
