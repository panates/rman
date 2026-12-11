[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman/cli](../README.md) / runCli

# runCli()

```ts
function runCli(options?): Promise<void>;
```

Runs one rman command line, as the `rman` binary does.

## Parameters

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

`options?`

</td>
<td>

\{ `app?`: [`RmanApplication`](../../classes/RmanApplication.md); `argv?`: `string`[]; `cwd?`: `string`; `presets?`: readonly `string`[]; \}

</td>
<td>

What to run and where. Every field is optional.

</td>
</tr>
<tr>
<td>

`options.app?`

</td>
<td>

[`RmanApplication`](../../classes/RmanApplication.md)

</td>
<td>

The application to run in. Defaults to a new one.

</td>
</tr>
<tr>
<td>

`options.argv?`

</td>
<td>

`string`[]

</td>
<td>

The arguments without `node` and the script, as in `['version', '--yes']`. Defaults to the
 process's own.

</td>
</tr>
<tr>
<td>

`options.cwd?`

</td>
<td>

`string`

</td>
<td>

Where the repository is looked for. Defaults to the current directory.

</td>
</tr>
<tr>
<td>

`options.presets?`

</td>
<td>

readonly `string`[]

</td>
<td>

Forwarded to [Repository.create](../../classes/Repository.md#create) - see its `presets`. `[]` is a caller with an
 ecosystem of its own, which is what the core's own fixture is.

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>

Resolves when the command has finished.

## Throws

The command's error, after it was printed to stderr. Nothing calls `process.exit`.
