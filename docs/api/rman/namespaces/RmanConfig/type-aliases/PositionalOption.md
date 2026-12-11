[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / PositionalOption

# PositionalOption

```ts
type PositionalOption = yargs.PositionalOptions;
```

One declared positional, as `CommandMetadata.positionals` holds them - yargs' own type, named
here so a command's author can reach it without depending on yargs. Check a positionals map
with `satisfies Record<string, PositionalOption>` to get errors on the line that caused them.
