[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / RunConfig

# RunConfig

```ts
type RunConfig = Record<string, 
  | string
  | RunStepFn
  | RunStepValue[]
| RunScriptOptions>;
```

The `run` block: scripts by name. Each value is a command, a function or a list of steps, or
the long form `{ exec, before, after, topo, ... }` - never a single step object, which at this
position would be read as the long form.

`run.vars` works at runtime but is not in this type: a typed JS config writing it needs a cast
(`run: { vars: { x: 2 }, build: ... } as RmanConfig['run']`). YAML and JSON configs are
unchecked and simply work.
