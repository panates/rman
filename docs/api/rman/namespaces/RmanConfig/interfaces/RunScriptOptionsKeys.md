[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / RunScriptOptionsKeys

# RunScriptOptionsKeys

The options of one `run.<script>` entry.

**Which level a key is read at is not uniform.** `concurrency`, `progress`, `changed` and
`changedSince` are read off the **root package only**, so they belong under `"[/]"`; a `"[*]"`
block declaring them is silently ignored. `logLevel`, `skip`, `if`, `override` and the step
slots are per package. `topo` and `bail` are read **both** ways and mean different things at
each: the root's `topo` picks the sort (topological vs alphabetical), a package's own decides
whether *it* waits for its dependencies. `bail` is read per package, and a package's resolved
value outranks even an explicit CLI flag - a root-level unmarked one reaches every package by
cascade, and then beats the flag too.

## Extended by

- [`RunScriptOptions`](RunScriptOptions.md)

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

<a id="property-after"></a> `after?`

</td>
<td>

 \| [`RunStepValue`](../../../type-aliases/RunStepValue.md) \| [`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
<td>

Step(s) to run after the script, after the package's own `post<script>` script - see
 `before`.

</td>
</tr>
<tr>
<td>

<a id="property-bail"></a> `bail?`

</td>
<td>

`boolean`

</td>
<td>

Whether this package's failure stops the run. Default `true`. A package's value outranks an
 explicit `--bail`/`--no-bail`; with no value the flag decides.

</td>
</tr>
<tr>
<td>

<a id="property-before"></a> `before?`

</td>
<td>

 \| [`RunStepValue`](../../../type-aliases/RunStepValue.md) \| [`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
<td>

Step(s) to run before the script. They add to the package's own `pre<script>` script rather
than replace it: `before -> pre<script> -> <script> -> post<script> -> after`.

</td>
</tr>
<tr>
<td>

<a id="property-changed"></a> `changed?`

</td>
<td>

`boolean`

</td>
<td>

Only run in packages that have changed since their last release - the config twin of
 `--changed`, read off the root.

</td>
</tr>
<tr>
<td>

<a id="property-changedsince"></a> `changedSince?`

</td>
<td>

`string`

</td>
<td>

Only run in packages changed since this commit or ref. Root only; used when
 `--changed-since` is not given.

</td>
</tr>
<tr>
<td>

<a id="property-concurrency"></a> `concurrency?`

</td>
<td>

`number`

</td>
<td>

How many packages run at once. Root only; default the CPU count. `--parallel` wins when
 given: a number is that many, `false` is one at a time, a bare `--parallel` the CPU
 count.

</td>
</tr>
<tr>
<td>

<a id="property-exec"></a> `exec?`

</td>
<td>

 \| [`RunStepValue`](../../../type-aliases/RunStepValue.md) \| [`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
<td>

Step(s) to run as this script itself. A list runs in sequence and may mix shell commands,
functions and step objects.

The package's own script (its `package.json` one, under the `node` built-in) wins over an
`exec` it inherited, so this runs for a package that does not define the script. An `exec`
in the package's own config file wins over its `package.json` script, with a warning.

</td>
</tr>
<tr>
<td>

<a id="property-if"></a> `if?`

</td>
<td>

`string` \| [`RunConditionFn`](../../../type-aliases/RunConditionFn.md)

</td>
<td>

Whether this script runs for a package at all - the small `changed and not private` grammar,
 or a `RunConditionFn` for a condition it cannot express. Both are evaluated per package when
 the run reaches it; a `${{ }}` expression here is not, having been resolved when the config
 loaded. A monorepo root has no status of its own: for its `if` and its steps' `if`,
 `changed` is always true, and `dirty` and `committed` are always false.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

`"silent"` \| `"error"` \| `"info"` \| `"verbose"`

</td>
<td>

This package's verbosity for the script. Per package. `--log-level` wins when given; unset,
 the root's `logLevel`, then `info`.

</td>
</tr>
<tr>
<td>

<a id="property-override"></a> `override?`

</td>
<td>

`boolean`

</td>
<td>

Use the config's steps even where the package defines its own. Per package; default
 `false`. Slot by slot: a slot the config leaves empty keeps the package's own steps.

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

Whether to draw the live progress panel. Root only; default `true`. `--progress`/
 `--no-progress` wins when given. The panel is off anyway when stdout is not a terminal or
 under `--json`.

</td>
</tr>
<tr>
<td>

<a id="property-skip"></a> `skip?`

</td>
<td>

`boolean`

</td>
<td>

Leave this package out of the script. Per package. On the root it also drops the root's own
 steps.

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

Dependency order. Default `true`. The root's value picks the sort for the whole list
 (topological, or alphabetical when `false`); a package's own decides whether it waits for
 its dependencies. `--topo`/`--no-topo` wins at both levels.

</td>
</tr>
</tbody>
</table>
