[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / ApplyResult

# ApplyResult

**What `applyPlan` actually did** - which is not derivable from the plan it was given: the
commits (one per group, plus the root's informational one), the tags created or found already
there (each group's, and the repository release tag), and whether it pushed.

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

<a id="property-commits"></a> `commits`

</td>
<td>

[`Commit`](Commit.md)[]

</td>
<td>

Every commit made, in order: the monorepo root's sync commit first when there is one, then
 one per group.

</td>
</tr>
<tr>
<td>

<a id="property-entries"></a> `entries`

</td>
<td>

[`Entry`](../../VersionPlanService/interfaces/Entry.md)[]

</td>
<td>

The plan, as given - `'bump'` entries included, so a caller can still relate the rest to it.

</td>
</tr>
<tr>
<td>

<a id="property-pushed"></a> `pushed`

</td>
<td>

`boolean`

</td>
<td>

Whether `git push` ran. `false` is the default and the common case.

</td>
</tr>
<tr>
<td>

<a id="property-tags"></a> `tags`

</td>
<td>

[`Tag`](Tag.md)[]

</td>
<td>

Every tag this run considered, in creation order. `created: false` means it was already
 there and left alone - which is a different outcome from having made it.

</td>
</tr>
<tr>
<td>

<a id="property-updated"></a> `updated`

</td>
<td>

[`Entry`](../../VersionPlanService/interfaces/Entry.md)[]

</td>
<td>

The entries whose manifest was actually written. **Not every `'bump'` entry**: a monorepo
 root's is informational, and `updated` is the number worth reporting.

</td>
</tr>
</tbody>
</table>
