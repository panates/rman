[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / Options

# Options

**Deliberately empty of anything language-specific.** A plugin adds what its own ecosystem
needs by augmenting this interface - see the `node` built-in, which adds `packageManager` and turns it
into `envinfo` categories. There is no `packageManager` here, and that is the point: the core
has no opinion about npm, so a repository in another language cannot end up reporting
"npm: Not Found", which is a wrong answer rather than a missing feature.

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

Defaults to `.rmanrc "packageManager.node"` (read off `Options.repository`), then to `npm` -
this package being installed is itself the statement that the repository is a Node one.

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
