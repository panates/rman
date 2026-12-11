[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / releaseTagPatterns

# releaseTagPatterns()

```ts
function releaseTagPatterns(pkg): string[];
```

**Every pattern that may name this package's releases**, in precedence order - its own, and,
only where the pattern was derived, the shared `v*` a repository used before it grew a second
version line. `findLatestTag` picks the boundary off it, and `changelog`'s `splitByRelease`
cuts the range at the tags it matches.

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string`[]
