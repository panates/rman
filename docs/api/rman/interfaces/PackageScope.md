[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PackageScope

# PackageScope

One package, as an expression sees it - the same shape for the package the config belongs to
 and for the repository itself, so `${{ repository.basename }}` reads the way `${{ pkg.basename }}` does.

## Extended by

- [`RepositoryScope`](RepositoryScope.md)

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
