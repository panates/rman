[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionPlanService](../README.md) / Cascade

# Cascade

```ts
type Cascade = "changed" | "dependents" | "group";
```

How far into its own group a bump reaches - `VersionPlanService.cascade`'s answer, per bump.

- `'changed'` - only the members with commits of their own.
- `'dependents'` - those, plus every in-group package that (transitively) depends on one.
- `'group'` - every member, changed or not.
