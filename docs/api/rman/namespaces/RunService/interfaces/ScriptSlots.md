[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / ScriptSlots

# ScriptSlots

The three slots a script is made of, each one step or several run in sequence. The same three
 names a `.rmanrc "run.<script>"` block uses, because they are the same three things.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-after"></a> `after?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
</tr>
<tr>
<td>

<a id="property-before"></a> `before?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
</tr>
<tr>
<td>

<a id="property-exec"></a> `exec?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
</tr>
</tbody>
</table>
