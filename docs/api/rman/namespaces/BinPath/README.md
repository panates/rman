[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / BinPath

# BinPath

Where a repository's **locally installed executables** live, so a command an author wrote
(`eslint .`, `cargo build`) is found the way it would be in their own shell.

Which directories is each platform's answer (`Platform.getBinPaths`); how a PATH is spelled is
handled here. **Every provider contributes, in `platforms` registration order.**

## Interfaces

- [EnvOptions](interfaces/EnvOptions.md)

## Type Aliases

- [ProcessEnv](type-aliases/ProcessEnv.md)
- [Provider](type-aliases/Provider.md)

## Functions

- [env](functions/env.md)
- [pathKey](functions/pathKey.md)
- [resolve](functions/resolve.md)
