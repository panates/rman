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
<th align="left">Description</th>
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
<td>

Steps that run after the script.

</td>
</tr>
<tr>
<td>

<a id="property-before"></a> `before?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
<td>

Steps that run before the script.

</td>
</tr>
<tr>
<td>

<a id="property-exec"></a> `exec?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
<td>

The script itself.

</td>
</tr>
</tbody>
</table>
