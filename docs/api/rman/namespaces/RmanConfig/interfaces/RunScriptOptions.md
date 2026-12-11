[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / RunScriptOptions

# RunScriptOptions

**Which level a key is read at is not uniform, and it follows what the key decides.**
`RunService` reads `concurrency`, `progress`, `changed` and `changedSince` off the **root
package only** - one scheduler, one answer for the whole batch - so those belong under
`"[/]"`, and a `"[*]"` block declaring them is silently ignored (measured: `concurrency: 1`
under `"[*]"` still ran two packages at once). `logLevel`, `skip`, `if`, `override` and the
step slots are per package. `topo` and `bail` are read **both** ways and mean different things
at each: the root's `topo` picks the sort (topological vs alphabetical), a package's own
decides whether *it* waits for its dependencies; the root's `bail` is the default, a package's
own outranks even an explicit CLI flag.

## Extends

- [`RunScriptOptionsKeys`](RunScriptOptionsKeys.md)
- [`ScopedVars`](../../../interfaces/ScopedVars.md)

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

Same, for its `post<script>` hook.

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

&hyphen;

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

Same, for this script's `pre<script>` hook.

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
 `--changed`, read off the root. It was read at runtime long before it was declared here, so
 a typed config could not say the thing that already worked.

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

&hyphen;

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

&hyphen;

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

Command(s) to run as this script itself, when the package's `package.json` doesn't define
 it. An array runs them in sequence, and may mix shell commands with functions.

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
 loaded.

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

&hyphen;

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

&hyphen;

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

&hyphen;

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

&hyphen;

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

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-vars"></a> `vars?`

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
</tbody>
</table>
