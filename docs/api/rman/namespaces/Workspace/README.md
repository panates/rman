[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / Workspace

# Workspace

How a repository is laid out, and who decides.

A namespace for the same reason `Manifest` is one: it is what a plugin can *augment*
(`declare module 'rman' { namespace Workspace { ... } }`), so whatever this seam grows later
arrives as a member here rather than as another top-level export. It merges with the class above,
so `Workspace.walk` and `Workspace.create` are reached the same way.

## Interfaces

- [Audience](interfaces/Audience.md)
- [Node](interfaces/Node.md)
- [Options](interfaces/Options.md)

## Type Aliases

- [DeclaredPlatform](type-aliases/DeclaredPlatform.md)
- [Provider](type-aliases/Provider.md)

## Functions

- [findRoot](functions/findRoot.md)
- [flatten](functions/flatten.md)
- [walk](functions/walk.md)
