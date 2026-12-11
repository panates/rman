[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / normalizeScriptValue

# normalizeScriptValue()

```ts
function normalizeScriptValue(value, at): RunStepValue[];
```

A `version.<slot>` value: one step, or several to run in sequence - the same shape, and the
same function, as `run.<script>.before`/`.exec`/`.after`. `topo` is refused by default here,
which is the one way this differs from `RunService`'s.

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

`value`

</td>
<td>

`unknown`

</td>
</tr>
<tr>
<td>

`at`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]
