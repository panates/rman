[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / ConfigKeyOf

# ConfigKeyOf\<T\>

```ts
type ConfigKeyOf<T> = T extends object ? K : T extends object ? C extends `${infer N} ${string}` ? N : C : never;
```

The declared `configKey`, or the first word of `command`.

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

<a id="type-parameter-t"></a> `T`

</td>
</tr>
</tbody>
</table>
