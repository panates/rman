[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / runLifecycleSlot

# runLifecycleSlot()

```ts
function runLifecycleSlot(
   pkg, 
   script, 
   slot, 
   fallback?, 
   options?
): Promise<void>;
```

Runs one slot of a lifecycle belonging to some operation other than `run` itself - `version`'s
hooks around the version write are the only one so far.

The package's own declaration for `script` and the caller's `fallback` combine slot by slot, by
the same rule `run` applies: npm's `preversion` does **not** replace a repository's
`.rmanrc version.before`; both run, the config's first. Only `version.exec` is a single answer,
and there the package's own still wins.

`fallback` is the caller's own configured step(s), **already evaluated** - this function does
not interpolate them. Each value runs as its own step, in order.

`options.stdio: 'stderr'` sends a shell step's output to stderr, for a caller whose stdout is a
document (`version --yes --json`).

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`script`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`slot`

</td>
<td>

keyof [`ScriptSlots`](../interfaces/ScriptSlots.md)

</td>
</tr>
<tr>
<td>

`fallback?`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `stdio?`: `"inherit"` \| `"stderr"`; \}

</td>
</tr>
<tr>
<td>

`options.stdio?`

</td>
<td>

`"inherit"` \| `"stderr"`

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>
