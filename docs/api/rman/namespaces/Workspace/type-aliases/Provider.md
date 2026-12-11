[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / Provider

# Provider

```ts
type Provider = (dir) => string[] | undefined;
```

**Where one directory's own child packages are** - the directories immediately below it that
hold a package, as absolute paths. `undefined` for "this is not a directory I recognize".

**A provider answers for one directory, not for the repository**, and that is the whole
correction. It used to be `(root) => { root, packageDirs }`: asked once, at the top, by the
first platform that recognized it - so in a polyglot repository the technology listed first in
`plugins` decided which directories were packages *at all*. Measured, and documented as a known
limitation for a year: a `Cargo.toml`-only package was simply not found until a provider that
looks for both was listed first.

Asked per directory, each platform only ever answers about its own packages - which is all a
platform knows - and the recursion is the core's (see `walk`). A Cargo workspace nested inside
a Node monorepo is then just a node in the tree whose children came from a different platform.

**Children, not descendants.** A provider returning the whole subtree would have to know what
the platforms below it consider a package; returning one level means it never has to. npm's
`workspaces` globs are already one level by construction (`deep: 0`).

Still directories rather than `Package` objects, for the reason it always was: discovery runs
before any package exists, so a provider returning packages would make discovery the owner of
identity too. A path is also unique by construction, where a name is only unique if the
ecosystem says so.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`[] \| `undefined`
