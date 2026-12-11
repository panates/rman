[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [GithubReleaseService](../README.md) / Options

# Options

Options of `GithubReleaseService.getPlan`.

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

<a id="property-ignoredirty"></a> `ignoreDirty?`

</td>
<td>

`boolean`

</td>
<td>

Uncommitted local changes anywhere in the repository make the release `'skip'` instead of
 `'error'` - same as `version`/`publish`'s other targets.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository?`

</td>
<td>

`string`

</td>
<td>

`owner/repo` override - otherwise the root's own `githubRelease.repository`, falling back
 to the `origin` remote's URL.

</td>
</tr>
</tbody>
</table>
