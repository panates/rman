[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / hasBreakingChangeFooter

# hasBreakingChangeFooter()

```ts
function hasBreakingChangeFooter(body): boolean;
```

Whether a commit `body` carries a Conventional Commits `BREAKING CHANGE:` (or
 `BREAKING-CHANGE:`) footer - the other, footer-based way to mark a breaking change, alongside
 the inline `!` the subject line alone can carry (see `parseSubject`, whose own
 `breaking` only ever reflects that marker, never a footer, since it only sees the subject).

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`body`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`boolean`
