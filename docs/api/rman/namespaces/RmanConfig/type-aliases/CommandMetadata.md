[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandMetadata

# CommandMetadata

```ts
type CommandMetadata = object;
```

What a command declares: its command string, options, help text and handler. Returned by the
factory passed to [declareCommand](../../../functions/declareCommand.md) or [registerCommand](../../../functions/registerCommand.md).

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

The yargs command string: the name, then its positionals - `'run <script> [args..]'`. The
first word is the command's name and the default `configKey`. Write it `as const`, or the
config key cannot be derived from it.

***

### config?

```ts
config?: Record<string, CommandOption>;
```

The options this command **owns** - the ones it contributes to `RmanConfig`, under
`configKey`. An option a command merely *reads* belongs to whoever declares it; name it in
`configKeys` instead. One key, one owner.

***

### configKey?

```ts
configKey?: string;
```

Where `config` lands in a `.rmanrc`. Defaults to the first word of `command`, and a dotted
path nests (`'run.build'` → `{ run: { build: ... } }`).

Set it when the first word is not a valid config key: `github-release` writes
`githubRelease`, since a config key is camelCase and a command name is hyphenated.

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

The one-line description `rman --help` shows for the command.

***

### examples?

```ts
examples?: object[];
```

Usage examples for the command's `--help`. `$0` in `command` is replaced by the program name.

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
checked against.

Only the description belongs here. Whether one is required (`<x>`) or variadic (`[x..]`) is
part of the command string.

***

### printsDocument?

```ts
printsDocument?: boolean;
```

**This command's stdout *is* its answer, so nothing may be printed around it** - set it on a
command like `rman config` (a loadable YAML document), `list` (a table) or `changelog` (the
notes themselves).

Every command without it gets a line naming the command when it starts and one giving the
result and the elapsed time when it ends. Those lines go to stderr, and they are also left out
under `--json`, `--config` and `--log-level silent`, whether this is set or not.

It does not change what `--json` does. A command that declares its own `json` option prints
its result as JSON under the global `--json`; any other command writes its log, if it has one,
to stdout as JSON Lines.

***

### shadowable?

```ts
shadowable?: boolean;
```

**Whether a contributed command may take this name.** Among the built-ins, `build` and `test`
set it. A contributed command of the same name replaces it, and the override is announced at
`--log-level verbose`.

The replaced built-in is not registered at all, so `--help` lists one command under the name.
Only a built-in's own setting counts: a contributed command that takes the name of any other
built-in, or one of its aliases, or `completion`, is an error ("would shadow rman's
built-in").

***

### ~~platform?~~

```ts
platform?: string | string[];
```

#### Deprecated

Write `platforms: ['node']`. Applied as `platforms` when that is absent, with a
warning on stderr each time the command runs.
