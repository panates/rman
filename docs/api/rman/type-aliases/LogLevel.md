[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / LogLevel

# LogLevel

```ts
type LogLevel = "silent" | "error" | "info" | "verbose";
```

How much a [Logger](../classes/Logger.md) prints. `silent` prints nothing; `error` prints failures only; `info`
adds routine progress; `verbose` adds extra detail. Each level includes the ones before it.
