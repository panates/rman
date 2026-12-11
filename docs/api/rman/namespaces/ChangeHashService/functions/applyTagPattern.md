[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / applyTagPattern

# applyTagPattern()

```ts
function applyTagPattern(
   pattern, 
   name, 
   version
): string;
```

The pattern expansion `expandTag` performs, on any pattern - `{name}` becomes `name`, `*`
 becomes `version`. Shared with the repository's own release tag, which uses a different pattern
 (see `releaseTagPattern`) but names tags the same way.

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

`pattern`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`name`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
