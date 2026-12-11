[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / parseSubject

# parseSubject()

```ts
function parseSubject(subject): ParsedSubject | undefined;
```

Parses a commit subject as Conventional Commits, or `undefined` if it doesn't match at all
 (a non-conventional message - still a real change, just with no `type` to key off of).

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
</tbody>
</table>

## Returns

[`ParsedSubject`](../interfaces/ParsedSubject.md) \| `undefined`
