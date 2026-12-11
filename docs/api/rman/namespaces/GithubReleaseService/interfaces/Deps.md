[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [GithubReleaseService](../README.md) / Deps

# Deps

Injectable "does this release already exist" check - mainly for tests, so they don't depend
 on network access or a real GitHub token. Same shape as `DockerPublishService.Deps`' own
 `imageExists`.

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

<a id="property-releaseexists"></a> `releaseExists?`

</td>
<td>

(`repository`, `tag`) => `Promise`\<`boolean`\>

</td>
<td>

Resolves `true` when `repository` (`owner/repo`) already has a release for `tag`. Default:
 a GitHub API lookup. A rejection makes the entry `'error'`.

</td>
</tr>
</tbody>
</table>
