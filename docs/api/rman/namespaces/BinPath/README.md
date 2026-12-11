[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / BinPath

# BinPath

Where a repository's **locally installed executables** live, so a command an author wrote
(`eslint .`, `cargo build`) is found the way it would be in their own shell.

Two halves, split by who actually owns them:

- **Which directories** is the *ecosystem's* answer, and the core has none - `node_modules/.bin`
  walked up the directory chain is npm's layout and nothing else's (a Python venv says
  `.venv/bin`, a Ruby project `bin`). The `node` built-in contributes it; see `Platform.getBinPaths`.
- **How a PATH is spelled** is the *operating system's*, and that stays here: the variable is
  `PATH` everywhere except Windows, where its case is whatever the environment happens to use.
  That has nothing to do with any ecosystem, and every provider would otherwise get it wrong
  separately.

**Every provider contributes, in `plugins` declaration order** - unlike `Manifest`/`Workspace`,
which take the first that recognizes a repository. A PATH is a list, and a repository holding two
ecosystems wants both sets of binaries reachable; "first wins" would silently hide one.

## Interfaces

- [EnvOptions](interfaces/EnvOptions.md)

## Type Aliases

- [ProcessEnv](type-aliases/ProcessEnv.md)
- [Provider](type-aliases/Provider.md)

## Functions

- [env](functions/env.md)
- [pathKey](functions/pathKey.md)
- [resolve](functions/resolve.md)
