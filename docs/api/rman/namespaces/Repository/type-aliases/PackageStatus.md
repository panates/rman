[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Repository](../README.md) / PackageStatus

# PackageStatus

```ts
type PackageStatus = "dirty" | "committed" | "changed" | "clean";
```

A package's git state, as [Repository.listStatus](../../../classes/Repository.md#liststatus) reports it: `dirty` has uncommitted
changes; `committed` has commits not yet in the upstream branch (no `hash` given); `changed`
differs from the given `hash`; `clean` is none of these.
