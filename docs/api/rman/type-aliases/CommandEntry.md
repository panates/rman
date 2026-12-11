[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CommandEntry

# CommandEntry

```ts
type CommandEntry = 
  | string
  | CustomCommand
  | CommandRegisterFunction;
```

One entry of `.rmanrc "commands"` - a command, or a **glob** naming `.js` modules that
`export default` one.

Both authoring forms count as "a command": the declarative `app => ({ ... })` factory, which is
the one to write, and the older `defineCommand({ ... })` object a `.rman/*.mjs` uses.
