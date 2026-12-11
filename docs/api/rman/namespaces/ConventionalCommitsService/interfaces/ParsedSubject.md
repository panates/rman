[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / ParsedSubject

# ParsedSubject

A commit subject split into its Conventional Commits parts, as `parseSubject` returns it.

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

<a id="property-breaking"></a> `breaking`

</td>
<td>

`boolean`

</td>
<td>

A `!` right before the `:` (e.g. `feat!:`) - Conventional Commits' inline breaking-change
 marker. Doesn't cover a `BREAKING CHANGE:` footer, since only the subject line is available.

</td>
</tr>
<tr>
<td>

<a id="property-description"></a> `description`

</td>
<td>

`string`

</td>
<td>

Everything after the `:` and the spaces that follow it, as written.

</td>
</tr>
<tr>
<td>

<a id="property-scope"></a> `scope?`

</td>
<td>

`string`

</td>
<td>

The text inside the parentheses, as written. Absent when the subject has no scope.

</td>
</tr>
<tr>
<td>

<a id="property-type"></a> `type`

</td>
<td>

`string`

</td>
<td>

The commit type (`feat`, `fix`, ...), lower-cased.

</td>
</tr>
</tbody>
</table>
