[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / fromRootOption

# fromRootOption()

```ts
function fromRootOption(verb): object;
```

`--from-root`/`-r` as a declaration: runs the command across the whole repository even when the
current directory is inside a package. `verb` is the command's own word for what it does and
starts the describe text. Spread it like the others: `...fromRootOption('Build')`.

Only for a command that scopes by the current directory.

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

`verb`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`fromRoot`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.alias`

</td>
<td>

`string`

</td>
<td>

`'r'`

</td>
</tr>
<tr>
<td>

`fromRoot.cliName`

</td>
<td>

`string`

</td>
<td>

`'from-root'`

</td>
</tr>
<tr>
<td>

`fromRoot.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`fromRoot.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
</tr>
</tbody>
</table>
