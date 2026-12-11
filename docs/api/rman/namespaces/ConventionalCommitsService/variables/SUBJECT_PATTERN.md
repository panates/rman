[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / SUBJECT\_PATTERN

# SUBJECT\_PATTERN

```ts
const SUBJECT_PATTERN: RegExp;
```

`type(scope): description`, optionally with a `!` breaking-change marker - Conventional
Commits' subject-line shape. Anything that doesn't match falls into "General Changes" as-is (for
changelog entries) or defaults to a patch-level change (for version bump severity) - see
`parseSubject`.
