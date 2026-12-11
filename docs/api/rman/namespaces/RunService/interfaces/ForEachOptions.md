[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / ForEachOptions

# ForEachOptions

What `forEachPackage` takes - the scheduling half of `Options`, with no script to read it from
 the config and no package filtering, which the caller has already done.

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

<a id="property-bail"></a> `bail?`

</td>
<td>

`boolean`

</td>
<td>

Stop the batch at the first failure. Default `true`, as `run`'s is.

</td>
</tr>
<tr>
<td>

<a id="property-label"></a> `label?`

</td>
<td>

`string`

</td>
<td>

The panel's title, the row's step name and the word in the failure - the command's own name
 (`check`) reads best.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

[`LogLevel`](../../../type-aliases/LogLevel.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-parallel"></a> `parallel?`

</td>
<td>

`number` \| `boolean`

</td>
<td>

Max packages at once: `true`/omitted = CPU count, a number = that many, `false` = serial.

</td>
</tr>
<tr>
<td>

<a id="property-progress"></a> `progress?`

</td>
<td>

`boolean`

</td>
<td>

Show the live progress panel. Default true; auto-disabled when stdout isn't a TTY.

</td>
</tr>
<tr>
<td>

<a id="property-topo"></a> `topo?`

</td>
<td>

`boolean`

</td>
<td>

Wait for a package's dependencies before running it. **Default `false`**, unlike `run`'s: a
command sweeping packages with an independent tool is the common case here, and a wait nobody
asked for costs the whole point of the call.

</td>
</tr>
</tbody>
</table>
