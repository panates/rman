[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunBinOptions

# RunBinOptions

What [runBin](../functions/runBin.md) takes. Every field is optional.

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

<a id="property-app"></a> `app?`

</td>
<td>

[`RmanApplication`](../classes/RmanApplication.md)

</td>
<td>

The application whose technologies put a repository's locally installed binaries on PATH -
`node_modules/.bin` for a Node repository, whatever another technology uses.

Omitted (a caller outside any repository) leaves the inherited PATH exactly as it was, which is
also what a repository naming no plugin gets.

</td>
</tr>
<tr>
<td>

<a id="property-cwd"></a> `cwd?`

</td>
<td>

`string`

</td>
<td>

Where to run it, and the directory `node_modules/.bin` is resolved from. Default `process.cwd()`.

</td>
</tr>
<tr>
<td>

<a id="property-env"></a> `env?`

</td>
<td>

`Record`\<`string`, `string` \| `undefined`\>

</td>
<td>

The child's whole environment, **replacing** `process.env` rather than added to it - spread
 `process.env` in yourself to extend it. The repository's binary directories are still
 prepended to its PATH. Default `process.env`.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

[`LogLevel`](../type-aliases/LogLevel.md)

</td>
<td>

Verbosity, defaulting to 'info'. This is what a caller holding the session's resolved level
passes in - `CommandContext.runBin` does exactly that, so a repository's own command honors
`--log-level` and `.rmanrc logLevel` without reading either itself.

- 'verbose' also prints the command before running it.
- 'info' streams the child's output through (`stdio: 'inherit'`).
- 'error'/'silent' capture it instead, and surface it only if the command fails - 'silent' not
  even then. An explicit `stdio` still wins over all of this.

</td>
</tr>
<tr>
<td>

<a id="property-online"></a> `onLine?`

</td>
<td>

(`line`, `stream`) => `void`

</td>
<td>

Called once per line of the child's output **instead of writing it to the terminal**, with the
stream each line came from, so a caller printing them can keep stdout and stderr apart.

</td>
</tr>
<tr>
<td>

<a id="property-stdio"></a> `stdio?`

</td>
<td>

`"inherit"` \| `"pipe"`

</td>
<td>

'inherit' streams the child's output straight to the terminal; 'pipe' captures it and resolves
 with it instead - for a binary being asked a question rather than doing work. Defaults to
 whatever `logLevel` implies (see below).

</td>
</tr>
</tbody>
</table>
