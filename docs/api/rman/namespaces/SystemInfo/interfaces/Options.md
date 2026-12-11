[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / Options

# Options

Options of `getSystemInfo`. Holds nothing language-specific: a plugin adds what its own
ecosystem needs by augmenting this interface - see the `node` built-in, which adds
`packageManager` and turns it into `envinfo` categories.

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

<a id="property-envinfo"></a> `envinfo?`

</td>
<td>

`RunConfig`

</td>
<td>

Extra `envinfo` categories, merged **over** the defaults - so an augmentation can replace
 `Binaries` rather than only append to it.

</td>
</tr>
<tr>
<td>

<a id="property-packagemanager"></a> `packageManager?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

Report this package manager's version under `Binaries`, plus the `npmPackages` sections.

Defaults to `.rmanrc "packageManager.node"` (read off `Options.repository`), then to the
package manager of the nearest lockfile, then to `npm`.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository?`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
<td>

The repository the report is about. The core uses it for nothing - `getRepositoryInfo` is a
separate call - and it is here **for augmentations**, which need somewhere to read a setting
from: the `node` built-in takes `.rmanrc "packageManager"` off it.

</td>
</tr>
</tbody>
</table>
