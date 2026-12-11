[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DockerPublishService](../README.md) / Deps

# Deps

Injectable "does this tag already exist" check - mainly for tests, so they don't depend on
 network access or a real Docker daemon. Same shape as `PublishService.Deps.npmViewVersion`.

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

<a id="property-imageexists"></a> `imageExists?`

</td>
<td>

(`image`, `tag`) => `Promise`\<`boolean`\>

</td>
</tr>
</tbody>
</table>
