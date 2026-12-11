[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [GitHelper](../README.md) / CommitProgress

# CommitProgress

```ts
type CommitProgress = (done, total) => void;
```

Called once with `(0, total)` before the first commit, then after each one - so a caller can
 show the total while the count is still zero.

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

`done`

</td>
<td>

`number`

</td>
</tr>
<tr>
<td>

`total`

</td>
<td>

`number`

</td>
</tr>
</tbody>
</table>

## Returns

`void`
