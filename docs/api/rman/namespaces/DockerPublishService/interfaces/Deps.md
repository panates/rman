[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DockerPublishService](../README.md) / Deps

# Deps

Injectable "does this tag already exist" check - mainly for tests, so they don't depend on
 network access or a real Docker daemon.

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

<a id="property-imageexists"></a> `imageExists?`

</td>
<td>

(`image`, `tag`) => `Promise`\<`boolean`\>

</td>
<td>

Answers whether `<image>:<tag>` exists on the registry. Absent means `docker manifest inspect`
 runs, and any failure reads as `false`.

</td>
</tr>
</tbody>
</table>
