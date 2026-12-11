[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / parallelOptions

# parallelOptions

```ts
const parallelOptions: object;
```

The three scheduling flags any command that sweeps packages can take - `--parallel`, `--bail`,
`--progress`.

**Exported as a group for the reason `packageFilterOptions` is**: a command spreading it gets the
flags spelled and behaving exactly as `run`'s, where restating them means `--parallel` quietly
accepting a number on one command and not on another. `--parallel`'s `coerce` is the part nobody
would copy correctly - it takes a boolean *or* a number, and the type of the parsed value is read
off that function.

**`--topo` is deliberately not in it.** `run`'s default is ordering on; a command reaching for
this is sweeping packages with an independent tool, where a wait nobody asked for costs the whole
point. A command that does want it declares it, and `forEachPackage` takes `topo` as an option.

The `describe` texts here name no `.rmanrc run.<script>` key, because a command using them owns
its own (`check.concurrency`) - which is also why `runOptions` keeps its own wording rather than
spreading this.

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

No `type`: the flag takes a boolean *or* a number, and `coerce` is what says so - which is
 also where `OptionValue` reads this option's type from.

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
