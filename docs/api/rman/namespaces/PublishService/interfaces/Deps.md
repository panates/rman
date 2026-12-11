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
</tr>
</tbody>
</table>
