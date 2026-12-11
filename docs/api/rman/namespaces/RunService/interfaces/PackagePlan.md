[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / PackagePlan

# PackagePlan

One package's share of a scheduled run: what to do, where, and under which rules - the unit the
scheduler takes.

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

<a id="property-at"></a> `at?`

</td>
<td>

readonly `string`[]

</td>
<td>

Where this script sits in the config (`['run', 'build']`) - what `RunStepContext.vars` is
 scoped to. Unset for a run with no script of its own, whose steps see the top-level `vars`.

</td>
</tr>
<tr>
<td>

<a id="property-bail"></a> `bail`

</td>
<td>

`boolean`

</td>
<td>

Abort the whole run when this package fails.

</td>
</tr>
<tr>
<td>

<a id="property-cwd"></a> `cwd`

</td>
<td>

`string`

</td>
<td>

The directory the steps run in - the package's own, or the repository root for a bookend.

</td>
</tr>
<tr>
<td>

<a id="property-label"></a> `label`

</td>
<td>

`string`

</td>
<td>

What the panel-off log line calls it: the package's name, or `root` for a bookend.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel`

</td>
<td>

[`LogLevel`](../../../type-aliases/LogLevel.md)

</td>
<td>

Verbosity of this package's plain log lines.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The panel row's name and the task's - unique within the run, and a package's own name, which
 is what lets dependency edges be handed to power-tasks as names.

</td>
</tr>
<tr>
<td>

<a id="property-pkg"></a> `pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

The package the steps belong to - the root package for a bookend.

</td>
</tr>
<tr>
<td>

<a id="property-scopedto"></a> `scopedTo?`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

The package the run was narrowed to by the directory it started in - `RunStepContext.scopedTo`.

</td>
</tr>
<tr>
<td>

<a id="property-steps"></a> `steps`

</td>
<td>

[`ScriptStep`](../type-aliases/ScriptStep.md)[]

</td>
<td>

The steps to run, in order.

</td>
</tr>
<tr>
<td>

<a id="property-topo"></a> `topo`

</td>
<td>

`boolean`

</td>
<td>

Wait for the package's dependencies in the same run before its first waiting step.

</td>
</tr>
</tbody>
</table>
