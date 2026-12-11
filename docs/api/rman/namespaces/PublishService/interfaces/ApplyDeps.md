[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / ApplyDeps

# ApplyDeps

`applyPlan`'s seams - the registry lookup, and how long to wait before each retry.

## Extends

- [`Deps`](Deps.md)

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
<tr>
<td>

<a id="property-retrydelaysms"></a> `retryDelaysMs?`

</td>
<td>

readonly `number`[]

</td>
<td>

One entry per retry, in milliseconds. Default `[10_000, 30_000]`; `[]` never retries.

</td>
</tr>
</tbody>
</table>
