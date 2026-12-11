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

**Anything else throws, naming the path.** It used to `return []`, which meant a value rman did
not recognize was dropped with no trace: writing a function here - the obvious guess, and now
the supported form - produced `1 succeeded, 0 failed` with the step never run (measured). A
configuration mistake has to be loud; silence here reads as success.

Exported, and the only implementation: `VersionService` used to carry a second one that behaved
differently, which is how `version.<slot>` came to join its array with `' && '`.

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
