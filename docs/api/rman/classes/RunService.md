[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunService

# RunService

Runs a script, or a function or a list of tasks, across the repository's packages under one
scheduler: concurrency, bail, dependency order and the progress panel.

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

**This is what a command reaches for instead of a `for` loop.**

`fn` is handed exactly what a **function step** gets - `pkg`, `cwd`, a `runBin` already bound to
that package's directory and this run's log level, and a `logger`.

Ordering is **off** unless `topo` asks for it. An empty `packages` list returns at once.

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
list across cores, say. It buys the concurrency limit and nothing else: there is no panel row,
nothing named in a failure, and no dependency order. Prefer `forEachPackage` for per-package
work.

**Settles the tasks already in flight before rejecting**, and starts no new task after the
first failure.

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
