[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CloudflarePublishService](../README.md) / Deps

# Deps

Injectable "is this version deployed" check, so a spec needs neither network nor wrangler.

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

<a id="property-isdeployed"></a> `isDeployed?`

</td>
<td>

(`deploy`) => `Promise`\<`boolean`\>

</td>
<td>

Answers whether `deploy`'s version is already deployed. Absent means Cloudflare is asked.

</td>
</tr>
</tbody>
</table>
