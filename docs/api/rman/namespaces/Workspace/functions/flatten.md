[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / flatten

# flatten()

```ts
function flatten(node): Node[];
```

Every node below `node`, depth-first, excluding `node` itself - the flat list `Repository`
 reports as its packages, since the root is not one of its own members.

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

`node`

</td>
<td>

[`Node`](../interfaces/Node.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`Node`](../interfaces/Node.md)[]
