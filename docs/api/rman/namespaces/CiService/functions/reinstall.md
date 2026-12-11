[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / reinstall

# reinstall()

```ts
function reinstall(repository, options?): Promise<void>;
```

`ci`: a from-scratch, reproducible install for CI pipelines. For every package (root
included), deletes `node_modules` and any lockfile - or, if the package defines its own
`"ci"` script, runs that instead. Once every package is clean, installs once at the root
with the configured package manager (`npm`/`yarn`/`pnpm`/`bun`).

Uses the same live progress panel as `run`/`build` (see `core/classes/progress-panel.ts`) while it
runs, falling back to a plain rmdir/clean/run/install log line per step when the panel is off.

Unlike `run`/`build`, it does *not* end with a per-package success tally: `ci`'s packages don't
have independently meaningful outcomes the way a build or test run does - wiping a package is
trivial and the one step that can genuinely fail, the install, is a single operation for the
whole repository. Counting "N succeeded" across packages would just be noise, so only actual
failures get called out (by name, with whatever output they produced), followed by one plain
completed/failed line.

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
