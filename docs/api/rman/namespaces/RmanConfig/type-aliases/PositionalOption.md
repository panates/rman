[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / PositionalOption

# PositionalOption

```ts
type PositionalOption = yargs.PositionalOptions;
```

One declared positional, as `CommandMetadata.positionals` holds them - yargs' own type, named
here so a command's author can reach it.

**An alias with no additions, and it earns its place anyway.** `positionals` was the one part
of a declaration that could only be typed by importing yargs, and a plugin does not depend on
yargs - rman does. Nothing enforced that, because a returned object literal is checked
structurally: measured on a JavaScript plugin, `positionals: { paths: { type: 'string' } }`
widens `'string'` to `string` and fails `PositionalOptionsType`, with the error arriving on
the whole `commands` key several levels of "is not assignable" away from the word that caused
it. A `satisfies Record<string, PositionalOption>` beside the options' own puts it back on the
line. Same reasoning as the flat `CommandOption` in `index.ts`.
