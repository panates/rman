[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / normalizeScriptValue

# normalizeScriptValue()

```ts
function normalizeScriptValue(
   value, 
   at, 
   options?
): RunStepValue[];
```

A `run.<script>.before`/`.exec`/`.after` (or `version.<slot>`) value: one step, or several to
run in sequence. A shell command or a function, and a list may mix them.

**Anything else throws, naming the path.**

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
<tr>
<td>

`options?`

</td>
<td>

\{ `topo?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.topo?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

## Returns

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]
