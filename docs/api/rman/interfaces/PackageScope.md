[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PackageScope

# PackageScope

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
 which is why both exist, and usually what a sibling path (`../../coverage/builder`) is keyed on.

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

Absolute path to the package's own directory - named as rman's own `Package.dirname` is.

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

Named `manifest`, not `json`: which file a package's identity lives in is the ecosystem's
business now (see `Plugin`'s manifest members), and `json` was that assumption showing through the one
remaining user-facing name. A config written against `${{ pkg.json... }}` needs the rename.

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
plugin claimed it. The same `Package.provider`, so one declaration can address a single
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

That directory relative to the repository root (`packages/builder`), which is what a command
 addressing another package from the root usually needs. Empty string for the root itself.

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
plan is computed. Reading it anywhere else throws rather than yielding `undefined`: no other
command has a target version, so an expression asking for one has been put in the wrong place,
and a config that quietly evaluates to "undefined" is the failure this evaluator exists to
prevent.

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

&hyphen;

</td>
</tr>
</tbody>
</table>
