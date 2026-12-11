[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / ProcessEnv

# ProcessEnv

```ts
type ProcessEnv = Record<string, string | undefined>;
```

An environment variable map, the shape of `process.env`. An `undefined` value is a variable
 that is not set.
