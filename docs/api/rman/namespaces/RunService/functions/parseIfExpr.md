[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / parseIfExpr

# parseIfExpr()

```ts
function parseIfExpr(raw): IfNode | undefined;
```

Parses an `if` expression into a tree. Returns `undefined` for a value that is not a string or
is blank.

`and`, `or` and `not` are matched case-insensitively. A `{NAME}` in a value is replaced by the
environment variable `NAME`, or by an empty string when it is not set. Tokens after a complete
expression are ignored: `changed dirty` parses as `changed`.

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

`raw`

</td>
<td>

`unknown`

</td>
</tr>
</tbody>
</table>

## Returns

[`IfNode`](../type-aliases/IfNode.md) \| `undefined`

## Throws

Error when a `( )` group is empty.
