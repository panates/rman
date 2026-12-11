[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / parseIfExpr

# parseIfExpr()

```ts
function parseIfExpr(raw): IfNode | undefined;
```

Recursive-descent parser over `tokenizeIf`'s output: expr := or ; or := and ('or' and)* ;
 and := unary ('and' unary)* ; unary := 'not' unary | GROUP | NAME ['=' VALUE]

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
