[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / applyFromRootOption

# applyFromRootOption()

```ts
function applyFromRootOption<T>(cmd, verb): Argv<T>;
```

Adds `--from-root`/`-r` to a yargs builder: run across the whole repository even when the current
directory is inside a package. `verb` is the command's own word for what it does and starts the
describe text.

Only for a command that scopes by the current directory.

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

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`cmd`

</td>
<td>

`Argv`\<`T`\>

</td>
</tr>
<tr>
<td>

`verb`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`Argv`\<`T`\>
