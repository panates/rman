[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [GithubReleaseService](../README.md) / ReleaseFields

# ReleaseFields

What `createOrUpdateRelease` sends GitHub besides the tag.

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

<a id="property-body"></a> `body`

</td>
<td>

`string`

</td>
<td>

The release notes, Markdown, already quoted and cut to fit.

</td>
</tr>
<tr>
<td>

<a id="property-draft"></a> `draft`

</td>
<td>

`boolean`

</td>
<td>

Create the release as a draft.

</td>
</tr>
<tr>
<td>

<a id="property-make_latest"></a> `make_latest?`

</td>
<td>

`"false"`

</td>
<td>

GitHub's own spelling, a string: sent only as `'false'`, for a group the repository does not
 follow, so GitHub's default leaves every other release Latest as it does today.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The release title - the tag.

</td>
</tr>
<tr>
<td>

<a id="property-prerelease"></a> `prerelease`

</td>
<td>

`boolean`

</td>
<td>

Mark the release as a prerelease.

</td>
</tr>
</tbody>
</table>
