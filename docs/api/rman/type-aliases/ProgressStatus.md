[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ProgressStatus

# ProgressStatus

```ts
type ProgressStatus = "pending" | "running" | "success" | "failed" | "skipped";
```

Where a [ProgressItem](../interfaces/ProgressItem.md) stands. An item starts `pending`; the caller moves it to `running`
and then to `success`, `failed` or `skipped`. An item still `pending` when the summary is taken
counts as `skipped`.
