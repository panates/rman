[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RepositoryScope

# RepositoryScope

Facts about the repository, on top of the root package's own - because the repository root *is*
 a package (`repository.name` is what its `package.json` says, `repository.basename` the directory
 it sits in, and the two genuinely differ). Sharing `PackageScope`'s shape is what makes
 `repository.version` read the way `pkg.version` does.

## Extends

- [`PackageScope`](PackageScope.md)

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-basename"></a> `basename`

</td>
<td>

`string`

</td>
<td>

The package directory's last segment (`builder`) - not always the same as `unscopedName`,
 and usually what a sibling path (`../../coverage/builder`) is keyed on.

</td>
</tr>
<tr>
<td>

<a id="property-dirname"></a> `dirname`

</td>
<td>

`string`

</td>
<td>

Absolute path to the package's own directory.

</td>
</tr>
<tr>
<td>

<a id="property-manifest"></a> `manifest`

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

The whole manifest, as a copy - so an expression can reach a field rman itself has no opinion
about (`${{ pkg.manifest.engines.node }}`).

</td>
</tr>
<tr>
<td>

<a id="property-monorepo"></a> `monorepo`

</td>
<td>

`boolean`

</td>
<td>

`true` when the repository has packages below its root, `false` for a single-package
 repository.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The package's own name, scope included (`@sqb/builder`).

</td>
</tr>
<tr>
<td>

<a id="property-packages"></a> `packages`

</td>
<td>

[`PackageScope`](PackageScope.md)[]

</td>
<td>

Every package in the repository - the root included only when it *is* the one package.

</td>
</tr>
<tr>
<td>

<a id="property-provider"></a> `provider`

</td>
<td>

`string`

</td>
<td>

Which ecosystem this package belongs to - `'node'` for one the `node` built-in read, empty when no
plugin claimed it. The same as `Package.provider`; one declaration can address a single
ecosystem in a polyglot repository (`if: "${{ pkg.provider === 'node' }}"`).

</td>
</tr>
<tr>
<td>

<a id="property-relativedir"></a> `relativeDir`

</td>
<td>

`string`

</td>
<td>

That directory relative to the repository root (`packages/builder`). Empty string for the
 root itself.

</td>
</tr>
<tr>
<td>

<a id="property-scope"></a> `scope`

</td>
<td>

`string` \| `undefined`

</td>
<td>

Just the scope (`@sqb`), or `undefined` for an unscoped package.

</td>
</tr>
<tr>
<td>

<a id="property-targetversion"></a> `targetVersion`

</td>
<td>

`string`

</td>
<td>

The version this run is about to write - **bound only during `version`**, and only once its
plan is computed. Reading it anywhere else throws rather than yielding `undefined`.

</td>
</tr>
<tr>
<td>

<a id="property-unscopedname"></a> `unscopedName`

</td>
<td>

`string`

</td>
<td>

The name with its scope stripped (`builder`).

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

`string`

</td>
<td>

The version the package's manifest holds now (`1.4.2`) - not the one a `version` run is about
 to write; that is `targetVersion`.

</td>
</tr>
</tbody>
</table>

## Methods

### package()

```ts
package(name): PackageScope | undefined;
```

One package by name, or `undefined` - for reaching a sibling's directory.

#### Parameters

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

`name`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`PackageScope`](PackageScope.md) \| `undefined`
