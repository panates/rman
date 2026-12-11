[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigValue

# ConfigValue\<T\>

```ts
type ConfigValue<T> = T | ((ctx) => T);
```

A config value that may be **written as a function instead**, computed per package at the moment
the config resolves.

`T` is what the function has to return, so the same checking applies either way - measured, with
a control: a typo inside a wrapped object is still caught, and so is one inside an object a value
function *returns*.

**Not for a step key.** `run.<script>.before`/`.exec`/`.after`, `run.<script>.if` and
`version.<slot>` already take a function, and it means something else there - code for `run` to
call in its own time, with its own context. Wrapping one of those would produce a type that
accepts a value function where a step is what actually runs. The key path decides which a
function is (`STEP_PATHS`, `CODE_SUBTREES`), and the type can only follow that split by hand.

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
