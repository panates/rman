[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / BranchGuardOptions

# BranchGuardOptions

Same idea as GitHub Actions' own `branches`/`branches-ignore` workflow filters - restricts a
 command to running only from certain branches (or refuses certain ones), instead of any.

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

<a id="property-allowbranch"></a> `allowBranch?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Globs the current branch must match one of (`--allow-branch`). Unset falls back to the root
 config's `allowBranch`.

</td>
</tr>
<tr>
<td>

<a id="property-ignorebranch"></a> `ignoreBranch?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Globs the current branch must match none of (`--ignore-branch`). Unset falls back to the root
 config's `ignoreBranch`.

</td>
</tr>
</tbody>
</table>
