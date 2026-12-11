[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CommitInfo

# CommitInfo

One commit, as [GitHelper.listCommits](../classes/GitHelper.md#listcommits) and [GitHelper.listAllCommits](../classes/GitHelper.md#listallcommits) return it.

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

Everything after the subject line (blank line included) - where Conventional Commits'
 footers/trailers live (`BREAKING CHANGE:`, `Release-As:`, ...) - see `conventional-commits.ts`.

</td>
</tr>
<tr>
<td>

<a id="property-files"></a> `files`

</td>
<td>

`string`[]

</td>
<td>

Absolute paths of every file this commit touched.

</td>
</tr>
<tr>
<td>

<a id="property-sha"></a> `sha`

</td>
<td>

`string`

</td>
<td>

The commit's full sha.

</td>
</tr>
<tr>
<td>

<a id="property-subject"></a> `subject`

</td>
<td>

`string`

</td>
<td>

The first line of the message, trimmed.

</td>
</tr>
</tbody>
</table>
