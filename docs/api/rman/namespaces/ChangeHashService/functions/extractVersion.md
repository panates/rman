[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / extractVersion

# extractVersion()

```ts
function extractVersion(tag, expandedPattern): string;
```

Strips the pattern's literal prefix (everything before its first `*`) from `tag` to get just
 the version part - e.g. tag `@sqb/builder@1.2.3` against pattern `@sqb/builder@*` → `1.2.3`.
 A pattern with no `*` is returned as its own "version" verbatim (an exact tag, nothing to
 strip).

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

`tag`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`expandedPattern`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
