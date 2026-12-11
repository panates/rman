[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionStampEntry

# VersionStampEntry

```ts
type VersionStampEntry = 
  | string
  | {
  constant?: string;
  file: string;
  optional?: boolean;
};
```

One `version.stamp` entry: a path, or a path plus the identifier to rewrite when it is not spelled
`version` and whether the entry is `optional`.

**`optional` marks an entry whose author cannot know whether the file holds a version.** A file
that exists and has nothing to rewrite is otherwise an error - that is what catches a typo'd path
or a renamed identifier before it silently ships a stale constant on every release. The case it
is wrong for is a *shared preset* naming one path for every package of a technology, which is
saying "stamp it where there is one" and cannot know which repositories keep a constant there.
A bare string still throws; the asker chooses, the way `file.exists()` and `file.resolve()`
already split the same question.
