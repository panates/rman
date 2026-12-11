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

A file that exists and has nothing to rewrite is an error, except for an `optional` entry, which
skips it - for an author who cannot know whether the file holds a version, such as a shared
preset naming one path for every package of a technology. A bare string still throws.
