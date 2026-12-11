[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / createStepContext

# createStepContext()

```ts
function createStepContext(
   pkg, 
   cwd, 
   onCommand?, 
   onLine?, 
   scopedTo?, 
   at?
): RunStepContext;
```

The context a function step or `if` is handed - see [RunStepContext](../../../interfaces/RunStepContext.md). `runBin` and
`logger` are bound to *this run*: `cwd` and the resolved log level.

`onCommand` is told what the step is spawning, for as long as it runs - the argv while a child
is up, `undefined` when it returns.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`cwd`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`onCommand?`

</td>
<td>

(`command`) => `void`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`onLine?`

</td>
<td>

(`line`, `stream?`) => `void`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`scopedTo?`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`at?`

</td>
<td>

readonly `string`[]

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

## Returns

[`RunStepContext`](../../../interfaces/RunStepContext.md)
