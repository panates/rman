[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunStepContext

# RunStepContext

What a **function step** is handed - a `run.<script>.before`/`.exec`/`.after` or a
`version.<slot>` written as JavaScript instead of a shell command, and the `if` deciding whether
a script runs at all.

An object rather than loose parameters, for the reason `CommandContext` is one: a member added
later must not break every step already written against it.

**The whole point of the function form is *when* it runs.** A `${{ }}` expression is evaluated
while the repository's config resolves - which every command does, `rman list` included - so it
can only ever answer questions about the state the config was loaded in, and anything it *did*
would happen on every invocation. A function step runs when its turn comes, with the real
objects, in the package's own directory. Reach for it exactly when that difference matters;
a shell command is still the right shape for a shell command.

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

<a id="property-cwd"></a> `cwd`

</td>
<td>

`string`

</td>
<td>

The directory this step is *about* - the package's own, or the repository root for a monorepo's
bookend. The same directory a shell step in this slot is spawned in.

**`process.cwd()` is NOT changed, and cannot be.** A shell step gets a real working directory
because it is a child process; a function step runs inside rman's own, and `run` executes
packages **concurrently** - one step calling `process.chdir()` would move the ground under
every other step running at that moment. So a relative path resolves against wherever rman was
invoked, which is almost never what the step meant:

```js
fs.writeFileSync('out.txt', data)                  // the repository root. Measured, and wrong.
fs.writeFileSync(path.join(ctx.cwd, 'out.txt'), data)   // the package
```

`ctx.runBin` is already bound to this directory, so a binary run through it needs no such care.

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

Logger at this run's resolved level. **Prefer it to `console`**: with the live progress panel
 on, a direct write lands beside the panel rather than in the step's own log.

</td>
</tr>
<tr>
<td>

<a id="property-pkg"></a> `pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
<td>

The package this step is running for - `pkg`, matching `${{ pkg }}` in an expression rather
than `CommandContext.package`. `package` is a reserved word, so that spelling forces every
author to rename it while destructuring (`{ package: current }`), which is friction paid at
every call site for no benefit.

Always set, unlike `CommandContext.package`: a step belongs to a package by construction, and
the repo-wide bookend belongs to the root package.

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

&hyphen;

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

The repository's locally installed binaries, already carrying this run's `cwd` and log level -
handed over rather than imported, for the reason `CommandContext.runBin` is.

</td>
</tr>
<tr>
<td>

<a id="property-scopedto"></a> `scopedTo?`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
<td>

The package the run was narrowed to because rman was started inside it, or `undefined` when it
covers the repository - started at the root, or with `--from-root`.

What a step asks to tell "the whole repository is building" from "just this package is":
`repository.currentPackage` answers where rman was started and cannot see `--from-root`. Set by
`run` and the commands built on it (`build`, `test`); `undefined` in a `version` hook, which
always covers the repository.

</td>
</tr>
<tr>
<td>

<a id="property-vars"></a> `vars`

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

The `vars` this step's slot sees - what a `${{ vars.x }}` written in the same place resolves
to: the top-level `vars`, then each `vars` block on the way down to the script (`run.vars`,
`run.<script>.vars`, or `version.vars` in a version hook), merged per key, closest last.

</td>
</tr>
</tbody>
</table>
