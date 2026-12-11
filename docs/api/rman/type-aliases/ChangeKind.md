[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ChangeKind

# ChangeKind

```ts
type ChangeKind = "fix" | "feature" | "breaking";
```

What the commits said *happened*, in Conventional Commits' own terms: a `!` or `BREAKING CHANGE:`
footer, a `feat:`, or anything else (a `fix:`, an unrecognized type, a non-conventional subject).

Three, because three is how many sizes a commit message distinguishes - which is a fact about
commit messages, not about any version format. It is deliberately **not** `patch`/`minor`/`major`:
those are semver's words for how a *number* moves, and a scheme numbering
`major.minor.build.revision` has four of those and no `patch` at all. `VersionScheme.bumpFor`
translates one of these into a bump that scheme actually has a name for.
