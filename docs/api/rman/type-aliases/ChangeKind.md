[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ChangeKind

# ChangeKind

```ts
type ChangeKind = "fix" | "feature" | "breaking";
```

What the commits said *happened*, in Conventional Commits' own terms: a `!` or `BREAKING CHANGE:`
footer, a `feat:`, or anything else (a `fix:`, an unrecognized type, a non-conventional subject).
`VersionScheme.bumpFor` translates one of these into a bump that scheme has a name for.
