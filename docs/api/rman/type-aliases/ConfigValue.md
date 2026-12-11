[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigValue

# ConfigValue\<T\>

```ts
type ConfigValue<T> = T | ((ctx) => T);
```

A config value that may be **written as a function instead**, computed per package at the moment
the config resolves.

`T` is what the function has to return, so the same checking applies either way.

**Not for a step key.** `run.<script>.before`/`.exec`/`.after`, `run.<script>.if` and
`version.<slot>` already take a function, and it means something else there - code for `run` to
call in its own time, with its own context.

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
