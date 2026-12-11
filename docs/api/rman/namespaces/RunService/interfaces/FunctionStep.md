[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / FunctionStep

# FunctionStep

A step that calls a function.

## Extends

- `StepBase`

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-command"></a> `command?`

</td>
<td>

`undefined`

</td>
<td>

Never set on a function step.

</td>
</tr>
<tr>
<td>

<a id="property-if"></a> `if?`

</td>
<td>

`string` \| [`RunConditionFn`](../../../type-aliases/RunConditionFn.md)

</td>
<td>

The step's own condition, from its object form - see `RunStepObject.if`.

</td>
</tr>
<tr>
<td>

<a id="property-label"></a> `label`

</td>
<td>

`string`

</td>
<td>

What the progress panel and the per-step log print: the command itself, or the function's
 own name.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The slot it came from - `before`/`exec`/`after`, which is what the log line shows.

</td>
</tr>
<tr>
<td>

<a id="property-run"></a> `run`

</td>
<td>

[`RunStepFn`](../../../type-aliases/RunStepFn.md)

</td>
<td>

The function to call, with the package's step context.

</td>
</tr>
<tr>
<td>

<a id="property-topo"></a> `topo?`

</td>
<td>

`boolean`

</td>
<td>

What a step written as an object said about waiting, `undefined` for one that said nothing -
 and the three are three different answers. See `RunStepObject.topo`.

</td>
</tr>
</tbody>
</table>
