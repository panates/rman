[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunStepValue

# RunStepValue

```ts
type RunStepValue = 
  | string
  | RunStepFn
  | RunStepObject;
```

One entry of a `before`/`exec`/`after` slot: a shell command, a function, or a
 [`RunStepObject`](#RunStepObject) saying something about the step. A list of them runs in
 sequence, and the forms mix freely within one list.
