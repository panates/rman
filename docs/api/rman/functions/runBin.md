[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / runBin

# runBin()

```ts
function runBin(
   bin, 
   argv, 
   options?
): Promise<RunBinResult>;
```

Runs one of the repository's locally installed binaries, passing **argv as an array** - no shell.

Use this over `exec` whenever the arguments aren't a fixed string: `exec` runs through a shell, so
an interpolated path containing a space silently becomes two arguments, and a value containing
`;` or `&&` becomes another command. Here they cannot - each element of `argv` arrives as exactly
one argument. `exec` remains the right tool for a command the config author wrote as a string,
shell operators and all (`run.<script>`, `version` hooks).

The binary is found by PATH, not spawned by path: `BinPath.env` prepends whatever the repository's
plugins say a local install lives in (`node_modules/.bin`
from `cwd` up the directory tree, which is what makes `eslint` resolve to the repository's own
copy - and on Windows resolve `eslint.cmd`, which spawning a bare path would not.

Rejects on a non-zero exit (the error names the command and the code) and on a missing binary,
where it asks the useful question instead of reporting `ENOENT`. A non-zero exit has to be an
error rather than a returned code: a lint or type-check step that passes in CI having checked
nothing is the outcome worth ruling out, and that is what silently discarding a code produces.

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

`bin`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`argv`

</td>
<td>

`string`[]

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`RunBinOptions`](../interfaces/RunBinOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`RunBinResult`](../interfaces/RunBinResult.md)\>
