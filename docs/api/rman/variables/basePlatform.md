[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / basePlatform

# basePlatform

```ts
const basePlatform: Platform;
```

The platform a package gets when **none** claimed its directory - a repository naming no
platform, or a directory none of the named ones recognized. Its `name` is empty, so
`Package.platform` is never `undefined`.

Every optional member is absent, and the absences are the behaviour:

- a reader that recognizes nothing → `Manifest.read` falls through to its own empty manifest,
  exactly as it does when no plugin answers;
- no `getWorkspace` → a repository naming no plugin has no packages beyond itself, which is the
  boundary working rather than failing (`workspaces` in a `package.json` is npm's idea);
- no `getBinPaths` → nothing is prepended to a child process's PATH, so the inherited one
  stands on its own rather than being guessed at;
- no `getRunSteps` → a package's steps come from its `.rmanrc` alone, the core's only source;
- no `versionPlanner` → `version` fails naming the key, rather than releasing a
  plausible but untrue set of packages from a default nobody chose.
