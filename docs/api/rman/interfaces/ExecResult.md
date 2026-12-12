[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ExecResult

# ExecResult

What [exec](../functions/exec.md) resolves with.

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

<a id="property-code"></a> `code?`

</td>
<td>

`number`

</td>
<td>

The exit code. A child ended by a signal gets `128 +` the signal's number (143 for
 `SIGTERM`), as a shell reports it, and fails. A child that could not be spawned gets 1.

</td>
</tr>
<tr>
<td>

<a id="property-error"></a> `error?`

</td>
<td>

`Error`

</td>
<td>

Set when the command failed - a non-zero exit, or the shell could not be spawned. Only seen
 with `throwOnError: false`; otherwise the promise rejects with it.

</td>
</tr>
<tr>
<td>

<a id="property-stdout"></a> `stdout?`

</td>
<td>

`string`

</td>
<td>

Everything the child wrote, **stdout and stderr together** in arrival order. Empty unless
 `stdio` is `'pipe'`.

</td>
</tr>
</tbody>
</table>
