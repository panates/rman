[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / parallelOptions

# parallelOptions

```ts
const parallelOptions: object;
```

The three scheduling flags any command that sweeps packages can take - `--parallel`, `--bail`,
`--progress`. Spread it into a command's options to get the flags spelled and behaving exactly as
`run`'s; read them back with [readParallelOptions](../functions/readParallelOptions.md).

**`--topo` is not in it.** A command that wants it declares it, and `forEachPackage` takes `topo`
as an option.

The `describe` texts here name no `.rmanrc run.<script>` key.

## Type Declaration

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-bail"></a> `bail`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.describe`

</td>
<td>

`string`

</td>
<td>

`'Stop at the first failure. Default true.'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-parallel"></a> `parallel`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`parallel.coerce()`

</td>
<td>

(`v`) => `number` \| `boolean` \| `undefined`

</td>
<td>

&hyphen;

</td>
<td>

Parses the flag as a boolean or a number: `'true'`/`'false'` as booleans, a number as that
 number, anything else as `true`.

</td>
</tr>
<tr>
<td>

`parallel.describe`

</td>
<td>

`string`

</td>
<td>

`'Max packages at once: omit/true for CPU count, a number for that many, false to run serially'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`parallel.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-progress"></a> `progress`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.describe`

</td>
<td>

`string`

</td>
<td>

`'Show a live progress panel (default: true; auto-disabled when not a TTY)'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>
