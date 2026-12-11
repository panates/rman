[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / commandRegistry

# commandRegistry

```ts
const commandRegistry: CommandRegisterFunction[] = [];
```

rman's built-in commands, in import order - what [registerCommand](../functions/registerCommand.md) pushes onto and what
every CLI run walks. A plugin or a repository never adds to it: a contributed command goes
through [declareCommand](../functions/declareCommand.md) and the config's `commands` key.
