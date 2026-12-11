[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionExtraKeys

# VersionExtraKeys

The `version.*` keys beyond the declared options: `stamp`, and the `before`/`exec`/`after` steps
run around the version write.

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

 \| [`RunStepValue`](../type-aliases/RunStepValue.md) \| [`RunStepValue`](../type-aliases/RunStepValue.md)[]

</td>
<td>

Same, after it (`postversion` in a Node repository).

</td>
</tr>
<tr>
<td>

<a id="property-before"></a> `before?`

</td>
<td>

 \| [`RunStepValue`](../type-aliases/RunStepValue.md) \| [`RunStepValue`](../type-aliases/RunStepValue.md)[]

</td>
<td>

Same, before the write (`preversion` in a Node repository).

</td>
</tr>
<tr>
<td>

<a id="property-exec"></a> `exec?`

</td>
<td>

 \| [`RunStepValue`](../type-aliases/RunStepValue.md) \| [`RunStepValue`](../type-aliases/RunStepValue.md)[]

</td>
<td>

Command(s) run at the version write itself, when the package does not declare a hook for that
 slot of its own (`version` in a Node repository's `package.json#scripts`, whatever a plugin's
 step source answers elsewhere - the package's own declaration wins, as in `run`). An array
 runs them in sequence. `${{ pkg.targetVersion }}` is bound here and in the two below, and
 nowhere else.

 A `RunStepFn` runs in place of a shell command - but note that `${{ pkg.targetVersion }}` is a
 *string* substitution, so a function reads the written version off `pkg` instead.

</td>
</tr>
<tr>
<td>

<a id="property-stamp"></a> `stamp?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<VersionStampEntry \| VersionStampEntry\[\]\>

</td>
<td>

Files whose hard-coded version is rewritten to the version being written, in the same commit
 as the bump - paths relative to the package's own directory (e.g. `["src/constants.ts"]`).
 Per-package cascaded; a listed file a package doesn't have is a silent no-op, so one `"[*]"`
 declaration covers a repo where only some packages carry one. A file that *exists* and holds
 nothing rewritable is an error instead - unless the entry is `{ file, optional: true }`, which
 is how a shared preset says "stamp it where there is one".

</td>
</tr>
</tbody>
</table>
