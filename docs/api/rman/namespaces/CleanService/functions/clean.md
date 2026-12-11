[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CleanService](../README.md) / clean

# clean()

```ts
function clean(repository, options?): Promise<void>;
```

`clean`: removes build output across every package (root included) - the replacement for
`ts-cleanup`, plus whatever else `.rmanrc clean.include`/`clean.exclude` says to remove.

**The `node` built-in's rather than always present, because what it knows how to delete is not
repository-shaped knowledge but TypeScript-shaped**: a compiled `.js`/`.js.map`/`.d.ts` beside
its `.ts` source, a `*.tsbuildinfo`, and a `node_modules` to skip while looking. A Cargo or Go
repository has `cargo clean` and `go clean` and nothing here would fire for it, so a core
`clean` was a command that only appeared to be general.

The `clean.include`/`clean.exclude` globs move with it, and that is the one cost worth naming:
they are ecosystem-neutral, so a repository wanting only those now has to name this plugin (or
write the two `rm` lines as a `run` script). Keeping a stub `clean` in core for them would mean
two commands with one name and a precedence rule between them - worse than the honest move.

For every package not opted out via its own (cascaded) `clean.skip: true`:
 - deletes compiled `.js`/`.js.map`/`.d.ts` files under its `src`/`test` (see `cleanTsArtifacts`);
 - deletes any `*.tsbuildinfo` incremental-build cache file anywhere in it;
 - deletes anything matching its own (cascaded) `clean.include` glob(s), minus `clean.exclude`.

`include`/`exclude` are resolved relative to *that* package's own directory - a root-level
`.rmanrc` pattern like `packages/*/build` is naturally evaluated from the repository root
(spanning every package in one pass), while a package's own override in its own `.rmanrc`
(e.g. `include: ./cache`) only ever reaches that one package, since a package normally
overrides rather than merges with the root's value for the same key.

Never touches `node_modules` - that's `ci`'s job, not this one.

Run from inside a single package's own directory, it only cleans that package unless
`options.fromRoot` says otherwise (see `Repository.currentPackage`).

Uses the same live progress panel as `run`/`build` (see `core/classes/progress-panel.ts`) - unlike
`ci`, cleaning genuinely is independent per-package work, so the final per-package tally stays.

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

`repository`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>
