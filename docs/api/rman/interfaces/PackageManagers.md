[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PackageManagers

# PackageManagers

`.rmanrc "packageManager"`: one entry per technology, by `Platform.name`. Empty here - each
platform that has a package manager to choose adds its own entry by declaration merging.

## Extends

- `NodePackageManagers`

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

<a id="property-node"></a> `node?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

The package manager for Node packages: `npm`, `yarn`, `pnpm` or `bun`. Absent means the one whose
 lockfile is nearest, then `npm`.

</td>
</tr>
</tbody>
</table>
