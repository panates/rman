[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ExecOptions

# ExecOptions

What [exec](../functions/exec.md) takes. Every field is optional.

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

The directory the command runs in, and the one binary directories are resolved from. Default
 `process.cwd()`.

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

Variables laid **over** the child's environment - `process.env` with the repository's binary
 directories on PATH. A `PATH` given here replaces that PATH whole.

</td>
</tr>
<tr>
<td>

<a id="property-online"></a> `onLine?`

</td>
<td>

(`line`, `stdio`) => `void`

</td>
<td>

Called once per line of output, with the stream it came from, as the child writes it. Only
 with `stdio: 'pipe'`; empty lines are passed too.

</td>
</tr>
<tr>
<td>

<a id="property-stdio"></a> `stdio?`

</td>
<td>

`"inherit"` \| `"stderr"` \| `"pipe"`

</td>
<td>

'inherit' streams the child directly to our stdio (used for non-TTY/CI passthrough).
 'stderr' does the same with the child's stdout sent to our stderr, for a command whose own
 stdout is a document. 'pipe' (default) captures output so the caller can drive a live view
 via onLine.

</td>
</tr>
<tr>
<td>

<a id="property-throwonerror"></a> `throwOnError?`

</td>
<td>

`boolean`

</td>
<td>

Reject on a non-zero exit (default `true`). Set false to read `code` instead - for a command
 whose failure is an expected answer rather than a problem (`docker buildx create --use` on a
 builder that already exists).

</td>
</tr>
</tbody>
</table>
