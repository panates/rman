[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / GitScope

# GitScope

`git` in a `${{ ... }}` expression: the checkout the repository sits in.

Read from the repository root once, the first time an expression asks, and kept for the rest of
the run. Every member is `undefined` outside a git checkout (or when `git` cannot run) - that is
not an error.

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

<a id="property-branch"></a> `branch`

</td>
<td>

`string` \| `undefined`

</td>
<td>

The current branch name. `undefined` on a detached HEAD, which is what a CI checkout often is
 - so `${{ git.branch ?? 'detached' }}` works.

</td>
</tr>
<tr>
<td>

<a id="property-dirty"></a> `dirty`

</td>
<td>

`boolean` \| `undefined`

</td>
<td>

Whether the working tree has uncommitted changes, untracked files included
 (`git status --porcelain` printed anything).

</td>
</tr>
<tr>
<td>

<a id="property-sha"></a> `sha`

</td>
<td>

`string` \| `undefined`

</td>
<td>

The full commit sha of `HEAD` (40 hex characters).

</td>
</tr>
<tr>
<td>

<a id="property-shortsha"></a> `shortSha`

</td>
<td>

`string` \| `undefined`

</td>
<td>

The first 7 characters of `sha`, always 7 - not git's own abbreviation, which can be longer.

</td>
</tr>
</tbody>
</table>
