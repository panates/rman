[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / Deps

# Deps

Injectable registry lookup - mainly for tests, so they don't depend on network access or a
 real published package.

## Extended by

- [`ApplyDeps`](ApplyDeps.md)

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

<a id="property-npmviewpackage"></a> `npmViewPackage?`

</td>
<td>

(`name`, `cwd`) => `Promise`\<[`NpmPackageView`](../../../interfaces/NpmPackageView.md) \| `undefined`\>

</td>
<td>

Looks up a package on the registry. Resolves `undefined` when the package was never published
 and rejects when the registry gave no answer. Absent means `npm view` runs.

</td>
</tr>
</tbody>
</table>
