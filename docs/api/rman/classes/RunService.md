[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunService

# RunService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had.

**Only `runScript` became a method**, because only it takes a repository. `getConfig`,
`parseIfExpr`, `normalizeScriptValue` and the rest take a `Package` or a raw value and stay
functions on the namespace below - the same rule that leaves `ChangeHashService` a namespace
entirely. Declared before the namespace, which TypeScript requires for the merge.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new RunService(app): RunService;
```

#### Parameters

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

`app`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`RunService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### forEachPackage()

```ts
forEachPackage(
   packages, 
   fn, 
   options?
): Promise<void>;
```

Runs `fn` once per package, under the same scheduler `run` uses - concurrency, `--bail`,
dependency order, the progress panel, and `console` routed to the right row.

**This is what a command reaches for instead of a `for` loop.** `check` was that loop:
`await runBin(...)` per package, which ignores `--parallel` outright, draws no panel, and had
re-implemented `--bail`, the package filters, the two-endings rule and a summary line - about
sixty lines of this service, already drifted (its own tally counted packages a bail had skipped
as successes, a bug fixed here separately). Measured on `panates/opra`: nineteen packages at
0.4-0.9s each, so eleven seconds of wall clock where the work is entirely independent.

`fn` is handed exactly what a **function step** gets - `pkg`, `cwd`, a `runBin` already bound to
that package's directory and this run's log level, and a `logger`. That is the answer to the
complaint this exists for: an imported `runBin` knows neither, and a command reaching for one
had to thread `cwd`, `app` and `logLevel` through by hand at every call.

Ordering is **off** unless `topo` asks for it: a command sweeping packages with an independent
tool is the common case, and a wait nobody asked for is the more expensive mistake here.

#### Parameters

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

`packages`

</td>
<td>

readonly [`Package`](Package.md)[]

</td>
</tr>
<tr>
<td>

`fn`

</td>
<td>

[`RunStepFn`](../type-aliases/RunStepFn.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`ForEachOptions`](../namespaces/RunService/interfaces/ForEachOptions.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

***

### parallel()

```ts
parallel<T>(tasks, options?): Promise<T[]>;
```

Runs `tasks` with at most `parallel` of them in flight - `Promise.all` under the repository's
own concurrency rule.

**The low-level half of `forEachPackage`, for work that is not per package** - sharding a file
list across cores, say. It buys the concurrency limit and nothing else: a bare list of functions
carries no name, so there is no panel row to label, nothing to name in a failure, and no
dependency to order by. That is why it is the second thing to reach for, not the first.

**Settles the tasks already in flight before rejecting.** A plain `Promise.all` rejects on the
first failure while its siblings keep running - with child processes behind them, that leaves
output arriving after the command has reported and exited.

#### Type Parameters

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

#### Parameters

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

`tasks`

</td>
<td>

readonly (() => `Promise`\<`T`\>)[]

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `parallel?`: `number` \| `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.parallel?`

</td>
<td>

`number` \| `boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`T`[]\>

***

### runScript()

```ts
runScript(script, options?): Promise<void>;
```

#### Parameters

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

`script`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/RunService/interfaces/Options.md) & `object`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>
