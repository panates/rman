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

**Here rather than in `VersionService`, because the rule it applies is this service's**: how a
package's own declaration for `script` and the caller's `fallback` combine, slot by slot -
`slotValues`, the same function `getScriptSteps` decides it with. Kept in two places that rule
would drift, and one of the copies would sit in the file that writes versions, which now runs
no command of its own at all.

So npm's `preversion` does **not** replace a repository's `.rmanrc version.before` any more;
both run, the config's first. Only `version.exec` is a single answer, and there the package's
own still wins.

`fallback` is the caller's own configured step(s), **already evaluated**: `version`'s three
paths are in `DEFERRED_PATHS` precisely because only the caller can bind
`${{ pkg.targetVersion }}`, so interpolating here would either be too early or need a scope this
service has no business holding.

`options.stdio: 'stderr'` sends a shell step's output to stderr, for a caller whose stdout is a
document (`version --yes --json`).

**A list, not one joined string.** `VersionService` used to `join(' && ')` an array into a
single shell line, which a function step cannot be part of - and which quietly changed the
semantics of the shell case too, since `cd x && y` in one process is not the same as two.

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
