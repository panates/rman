[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / OptionScalar

# OptionScalar\<O\>

```ts
type OptionScalar<O> = O extends object ? R : O extends object ? C : O extends object ? string : O extends object ? number : O extends object ? boolean : unknown;
```

The scalar behind a yargs `type`, in decreasing order of how much each says.

`coerce` first: it is a function that *produces* the value, so its return type is the answer and
whatever `type` claims is a description of the input. `run --parallel` is the case - it takes a
flag, a number or `false` and coerces them into `boolean | number | undefined`, which no `type`
can state. Then `choices`, which narrows a `type` to the values it allows; then the `type`
itself. An option declaring none of the three is `unknown` rather than `any` - a value nothing
described should not silently type-check against everything.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-o"></a> `O`

</td>
</tr>
</tbody>
</table>
