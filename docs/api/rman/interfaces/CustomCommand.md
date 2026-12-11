[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CustomCommand

# CustomCommand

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

&hyphen;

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

&hyphen;

</td>
</tr>
</tbody>
</table>
