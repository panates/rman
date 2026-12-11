[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CustomCommand

# CustomCommand

A repository's own command, in the object form - what a `.rman/<name>.mjs` module default-exports
through [defineCommand](../functions/defineCommand.md), or an entry of `.rmanrc "commands"`.

A module whose export has no `handler` function or no `describe` is not loaded; rman warns and
the rest of the CLI keeps working. A command whose name is a built-in's (other than `build` and
`test`) is refused with an error.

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

<a id="property-builder"></a> `builder?`

</td>
<td>

(`argv`) => `Argv`

</td>
<td>

Declares the command's own options and positionals on the yargs instance it is given, and
 returns it. Omit it for a command that takes none.

</td>
</tr>
<tr>
<td>

<a id="property-command"></a> `command?`

</td>
<td>

`string`

</td>
<td>

yargs command string, for a command taking positionals (`'deploy <stage>'`). Defaults to the
 module's own file name.

</td>
</tr>
<tr>
<td>

<a id="property-configkeys"></a> `configKeys?`

</td>
<td>

[`ConfigKeys`](../type-aliases/ConfigKeys.md)

</td>
<td>

See `ConfigKeys` - what `rman <this command> --config` narrows its output to.

</td>
</tr>
<tr>
<td>

<a id="property-describe"></a> `describe`

</td>
<td>

`string`

</td>
<td>

One line for `rman --help`. Required: a module without it fails to load.

</td>
</tr>
<tr>
<td>

<a id="property-handler"></a> `handler`

</td>
<td>

(`context`, `args`) => `void` \| `Promise`\<`void`\>

</td>
<td>

Runs the command. Gets the context (repository, `runBin`, `logger`, …) and the parsed argv,
 camel-cased.

</td>
</tr>
</tbody>
</table>
