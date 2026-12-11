[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / ConfigBlock

# ConfigBlock\<K\>

```ts
type ConfigBlock<K> = K & ScopedVars;
```

One config block as a `.rmanrc` may actually write it: the keys themselves, their `+key` append
forms, and the `vars` that scopes the subtree.

This is what a hand-written options interface said by extending
`XOptionsKeys, ScopedVars` - clauses every new one had to remember. Derived, it cannot be
forgotten. `ScopedVars` is folded in **before**
`ScopedVars` is added, so no `+vars` is generated: appending to `vars` means nothing, since
objects merge either way.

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

<a id="type-parameter-k"></a> `K`

</td>
</tr>
</tbody>
</table>
