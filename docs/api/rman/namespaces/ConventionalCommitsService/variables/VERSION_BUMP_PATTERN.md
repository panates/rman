[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / VERSION\_BUMP\_PATTERN

# VERSION\_BUMP\_PATTERN

```ts
const VERSION_BUMP_PATTERN: RegExp;
```

A bare version-bump commit (`"6.0.1"`, `"v2.3.0-beta.1"`, ...) - many release tools commit the
 version bump itself with just the new version number as the message. That's a release marker,
 not a real change worth describing (or worth bumping a version over on its own), so it's
 dropped everywhere a real change is being looked for.
