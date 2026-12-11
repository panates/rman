[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / OptionScalar

# OptionScalar\<O\>

```ts
type OptionScalar<O> = O extends object ? R : O extends object ? C : O extends object ? string : O extends object ? number : O extends object ? boolean : unknown;
```

The scalar behind a yargs `type`: the return type of `coerce` if declared, else the union of
`choices`, else the scalar `type` denotes. An option declaring none of the three is `unknown`.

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
