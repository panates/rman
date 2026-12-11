[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CommandContext

# CommandContext

What a repository's own command is handed.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-foreachpackage"></a> `forEachPackage`

</td>
<td>

(`packages`, `fn`, `options?`) => `Promise`\<`void`\>

</td>
<td>

Runs `fn` once per package under the scheduler `run` uses - `--parallel`, `--bail`, dependency
order on request, the progress panel, and `console` routed to the right row. Throws when any
package failed, with the recap already printed.

`fn` is handed exactly what a **function step** gets - `pkg`, `cwd`, a `runBin` already bound to
that package's directory and this run's log level, and a `logger`.

```js
await context.forEachPackage(checkable, async ({ pkg, runBin }) => {
  await runBin('dpdm', [...FLAGS, entry]);
}, { label: 'check', parallel: args.parallel, bail: args.bail });
```

</td>
</tr>
<tr>
<td>

<a id="property-logger"></a> `logger`

</td>
<td>

[`Logger`](../classes/Logger.md)

</td>
<td>

Logger at this run's resolved level, for a command's own narration.

</td>
</tr>
<tr>
<td>

<a id="property-package"></a> `package`

</td>
<td>

[`Package`](../classes/Package.md) \| `undefined`

</td>
<td>

The package whose directory rman was invoked from, or `undefined` at the repository root (and
in a single-package repository, which is always "at the root") - the same
`Repository.currentPackage` the built-in commands scope themselves by. A command that only
makes sense inside a package should say so itself rather than assume.

</td>
</tr>
<tr>
<td>

<a id="property-parallel"></a> `parallel`

</td>
<td>

\<`T`\>(`tasks`, `options?`) => `Promise`\<`T`[]\>

</td>
<td>

Runs `tasks` with at most `parallel` of them in flight - `Promise.all` under the repository's
own concurrency rule. For work that is not per package (sharding a file list); anything per
package wants `forEachPackage`.

Rejects with the first failure once the tasks already started have settled, so nothing is left
running behind the throw.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

[`Repository`](../classes/Repository.md)

</td>
<td>

The resolved repository - every package found and its config interpolated.

</td>
</tr>
<tr>
<td>

<a id="property-runbin"></a> `runBin`

</td>
<td>

(`bin`, `argv`, `options?`) => `Promise`\<[`RunBinResult`](RunBinResult.md)\>

</td>
<td>

Runs one of the repository's locally installed binaries - `runBin` (see
`../utils/run-bin.ts`), already carrying **this run's** settings: `cwd` defaults to the
repository root, and `logLevel` to the level resolved from `--log-level` and
`.rmanrc logLevel`. Either can still be overridden per call.

Prefer it to importing `runBin` straight from `'rman'`, which knows neither setting.

</td>
</tr>
</tbody>
</table>
