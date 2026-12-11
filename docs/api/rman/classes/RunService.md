[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunService

# RunService

Runs a script, or a function or a list of tasks, across the repository's packages under one
scheduler: concurrency, bail, dependency order and the progress panel. Reach it with
`app.getService('run')`.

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
`packages` is used as given: no filter and no `.rmanrc "skip"` is applied.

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

#### Throws

Error `"<label>" failed` when `fn` fails for any package, with `logged: true`.

#### Throws

Error when one of the packages is already running the same sweep in a parent rman.

#### Example

```ts
await app.getService('run').forEachPackage(packages, async function check({ runBin }) {
  await runBin('dpdm', ['-T', 'src/index.ts']);
}, { label: 'check' });
```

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

Runs `script` in every selected package, in dependency order by default, with the live
progress panel when stdout is a terminal.

A package's steps for `script` are its `.rmanrc "run.<script>"` `before`/`exec`/`after`
together with what its platform contributes (for a Node package, `package.json#scripts` with
`pre<script>`/`post<script>`). The config's `before` runs first and its `after` last; for
`exec` the package's own script wins unless `override: true` is set.

- **The monorepo root never runs `script` itself.** Only its `before` and `after` steps run,
  once each: before every package and after every package.
- **Inside a package directory** only that package runs, and the root's steps do not, unless
  `options.fromRoot` is set.
- **A package is left out** when its `.rmanrc "skip"` or `run.<script>.skip` is `true`, when its
  `run.<script>.if` does not match, or when it has no steps for `script`.
- **When every package was filtered out** but some package defines `script`, it reports
  "Nothing to run" and returns without an error.
- `run.<script>.bail` in a package's config wins over `options.bail` for that package.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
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
<td>

The script name, e.g. `build`.

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/RunService/interfaces/Options.md) & `object`

</td>
<td>

Package selection and scheduling. `commandName` is the word the plain log
lines use for this run and part of what detects a script that runs itself; default `run`.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

#### Throws

Error `No package defines a "<script>" script.` when no package (the monorepo root not
counted) has steps for it.

#### Throws

Error when the same script of the same package is already running in a parent rman
(a script that calls rman to run itself).

#### Throws

Error `"<script>" failed` when a step fails in any package.

#### Throws

Error when a `run.<script>` step value is malformed, when `platform` names a platform no
package belongs to, when the packages form a dependency cycle under `topo`, or when
`changedSince` is not a commit git can diff against.

The first three errors carry `logged: true`: the message was already printed.

#### Example

```ts
await app.getService('run').runScript('build');
await app.getService('run').runScript('test', { changed: true, parallel: false, bail: false });
```
