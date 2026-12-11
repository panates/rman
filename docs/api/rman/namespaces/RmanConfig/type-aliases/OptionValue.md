[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / OptionValue

# OptionValue\<O\>

```ts
type OptionValue<O> = O extends object ? OptionScalar<O>[] : O extends object ? OptionScalar<O>[] : OptionScalar<O>;
```

One option's value type: the scalar its `type` denotes, in a list when it is one.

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
