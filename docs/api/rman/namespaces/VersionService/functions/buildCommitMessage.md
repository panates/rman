[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / buildCommitMessage

# buildCommitMessage()

```ts
function buildCommitMessage(
   repository, 
   entries, 
   messageOverride?
): string;
```

The message of one group's release commit.

`.rmanrc version.commitMessage` (root-level) when it is set and every package in the commit
shares one version - `{version}` is that version, `{name}` the packages' names, comma-separated.
Unset, `chore(release): v{version}` while the repository releases along one version line, and
`chore(release): <name>@<version>, ...` once it releases along several, so each commit says what
it released. A commit spanning different versions always takes that listing form.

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

`repository`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
</tr>
<tr>
<td>

`entries`

</td>
<td>

[`Entry`](../../VersionPlanService/interfaces/Entry.md)[]

</td>
</tr>
<tr>
<td>

`messageOverride?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
