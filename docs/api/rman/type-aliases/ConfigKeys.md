[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigKeys

# ConfigKeys

```ts
type ConfigKeys = string[] | ((args) => string[]);
```

Which `.rmanrc` keys a command reads, for `--config` to print instead of running it - a dotted
path each (`'run.build'`, `'publish.docker'`), or a function of the parsed argv when the answer
depends on it (`run <script>` reads `run.<script>`).

**Declared beside the command rather than in a list somewhere central**, so it cannot drift out
of step with the code that does the reading, and so a plugin's command or a `.rman/*.mjs` one can
say it too. Omitted, `--config` prints the whole effective config - the honest answer when
nothing has said which part matters.
