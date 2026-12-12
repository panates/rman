[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ExecService

# ExecService

Runs an arbitrary shell command in every matching package's directory. Reach it with
`app.getService('exec')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new ExecService(app): ExecService;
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

`ExecService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### exec()

```ts
exec(command, options?): Promise<void>;
```

`exec`: runs `command` (an arbitrary shell command, not an npm script) directly in every
matching package's own directory - unlike `run`, there's no `package.json` script to resolve
and no `pre<script>`/`post<script>` npm lifecycle convention to honor, since the command isn't
tied to any script name at all. Everything else about how packages are selected and scheduled
matches `run`: topological order and per-package bail by default, the same live progress panel
(falling back to a classic one-line-per-package log when it's off), and the same
`--scope`/`--ignore`/`--deps`/`--dependents`/`--changed` package filtering.

When the current directory is inside a package, only that package runs unless `fromRoot` is
set. A package its own `.rmanrc "skip"` excludes never runs. When no package matches, it logs
"No package matched." and returns without an error.

No `.rmanrc "run.<script>"` block is read: each option is one setting for the whole run, with
no per-package override.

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

`command`

</td>
<td>

`string`

</td>
<td>

The shell command, run as written in each package directory.

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ExecService/interfaces/Options.md)

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

#### Throws

Error when `platform` names a platform no package belongs to.

#### Throws

Error when `topo` is on and the packages form a dependency cycle.

#### Throws

Error when `changedSince` is not a commit git can diff against.

#### Throws

Error `"exec" failed` when the command fails in any package. The error carries
`logged: true`: the failure was already printed.

#### Example

```ts
await app.getService('exec').exec('git status --short', { parallel: false });
```
