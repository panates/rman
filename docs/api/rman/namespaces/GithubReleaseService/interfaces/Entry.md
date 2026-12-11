[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [GithubReleaseService](../README.md) / Entry

# Entry

One release outcome - see `getPlan`. At most one of these, for the repository, unless it
 releases per group (`githubRelease.perGroup`): then one per version group.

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

<a id="property-group"></a> `group?`

</td>
<td>

`string`

</td>
<td>

Under per-group releases: the group's name - `default`, or the one `.rmanrc group` gave.

</td>
</tr>
<tr>
<td>

<a id="property-latest"></a> `latest?`

</td>
<td>

`boolean`

</td>
<td>

Under per-group releases: whether this is the group the repository follows, whose release
 GitHub marks Latest.

</td>
</tr>
<tr>
<td>

<a id="property-members"></a> `members?`

</td>
<td>

[`Package`](../../../classes/Package.md)[]

</td>
<td>

Under per-group releases: the group's packages, whose notes and assets the release carries.

</td>
</tr>
<tr>
<td>

<a id="property-package"></a> `package`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

The repository root - a release covers the whole source tree, not one package. Under
 per-group releases, the group's first package.

</td>
</tr>
<tr>
<td>

<a id="property-reason"></a> `reason?`

</td>
<td>

`string`

</td>
<td>

Why the entry has its status, in words. Set for every status the service produces.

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

`owner/repo` this release lands in - unset only when it couldn't be resolved (an `'error'`).

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

`"publish"` \| `"skip"` \| `"error"` \| `"up-to-date"`

</td>
<td>

`'publish'` to create, `'up-to-date'` when GitHub already has a release for the tag,
 `'skip'` when it is left out on purpose, `'error'` when it cannot go ahead.

</td>
</tr>
<tr>
<td>

<a id="property-tag"></a> `tag?`

</td>
<td>

`string`

</td>
<td>

The tag this release belongs to - the repository release tag on a calendar version, the
 single shared version's tag otherwise.

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

`string`

</td>
<td>

The repository's own release version (see `buildRootEntry`), or the group's.

</td>
</tr>
</tbody>
</table>
