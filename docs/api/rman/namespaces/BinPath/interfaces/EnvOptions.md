[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / EnvOptions

# EnvOptions

What [BinPath.env](../functions/env.md) takes.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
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

`readonly`

</td>
<td>

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
<td>

The application whose technologies contribute directories. Omitted where a caller genuinely
 has none - `exec` outside a repository - which leaves the inherited PATH untouched.

</td>
</tr>
<tr>
<td>

<a id="property-cwd"></a> `cwd?`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

The directory the command will run in. Default `process.cwd()`.

</td>
</tr>
<tr>
<td>

<a id="property-env"></a> `env?`

</td>
<td>

`readonly`

</td>
<td>

[`ProcessEnv`](../type-aliases/ProcessEnv.md)

</td>
<td>

The environment to derive from, like `process.env`. Default `process.env`.

</td>
</tr>
</tbody>
</table>
