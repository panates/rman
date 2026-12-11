[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / ScriptStep

# ScriptStep

```ts
type ScriptStep = 
  | CommandStep
  | FunctionStep;
```

One step of a script - a shell command, or a function ([RunStepFn](../../../type-aliases/RunStepFn.md)).

A union rather than one shape with two optional fields, so every consumer is made to say which
it is handling: the executor that forgets is the one that silently runs nothing, which is
exactly the bug this type replaces (a function in `after` used to be dropped by
`normalizeScriptValue` and reported as a step that succeeded).
