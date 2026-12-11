[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / Manifest

# Manifest

The registry, merged onto the `Manifest` interface so one name carries both the shape and the
operations - `Manifest.read(dir)` returns a `Manifest`.

A namespace rather than loose `addManifestProvider`/`readManifest` functions because a namespace
is what a plugin can *augment*: `declare module 'rman' { namespace Manifest { ... } }` is how
the `node` built-in already adds to `SystemInfo`, and anything this seam grows later can arrive the
same way instead of as another top-level export.

## Functions

- [dependenciesOf](functions/dependenciesOf.md)
- [fileNames](functions/fileNames.md)
- [publishedVersion](functions/publishedVersion.md)
- [read](functions/read.md)
- [referencesTo](functions/referencesTo.md)
- [runtimeDependenciesOf](functions/runtimeDependenciesOf.md)
- [setReference](functions/setReference.md)
- [splitName](functions/splitName.md)
- [stampVersion](functions/stampVersion.md)
- [updateDependencyVersions](functions/updateDependencyVersions.md)
- [write](functions/write.md)
