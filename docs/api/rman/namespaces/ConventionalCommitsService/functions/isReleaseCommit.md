[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / isReleaseCommit

# isReleaseCommit()

```ts
function isReleaseCommit(subject, commitMessageTemplate?): boolean;
```

Whether `subject` is a release marker rather than a real change - dropped everywhere real
changes are looked for (changelog entries, and what counts as "changed" for a version bump).

Covers the bare-version form other tools use (`VERSION_BUMP_PATTERN`) plus every message shape
`version` itself writes: its commit message (`commitMessageTemplate`, or the built-in
`"chore(release): v{version}"` when a repo doesn't override it), the multi-version form that
template falls back to when one commit spans several versions (
`chore(release): a@1.2.0, b@1.3.0`), and the monorepo root's own version-sync commit. Without
this, rman's own release commits show up in the changelogs it generates - visible whenever the
boundary reaches back past a previous release (see `ChangeHashService.detect`'s `catchUpFile`).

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

`subject`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`commitMessageTemplate?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`boolean`
