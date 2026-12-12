[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / findLatestTag

# findLatestTag()

```ts
function findLatestTag(git, pkg): Promise<string | undefined>;
```

This package's most recent release tag, without touching the network. A `{name}`-bearing
 pattern lists that package's *own* tags (`git tag --list`) and takes the newest by semver, so
 `pkg@2.0.0` wins over `pkg@2.0.0-beta.32`; a repo-wide pattern instead finds the nearest tag
 HEAD actually descends from (`git describe`), since no single package "owns" that tag.
 `undefined` if never tagged at all (a fresh package, or one that's never been released). Where
 the pattern was derived and the package has no tag of its own yet, the repository's shared `v*`
 tag answers. Shared by `changelog` (reading the last-documented version) and `version` (finding
 the boundary a bump measures "since").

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

`git`

</td>
<td>

[`GitHelper`](../../../classes/GitHelper.md)

</td>
</tr>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`string` \| `undefined`\>
