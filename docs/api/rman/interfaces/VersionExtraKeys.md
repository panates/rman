[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionExtraKeys

# VersionExtraKeys

The rest of `version.*` - the keys an option **cannot** describe, which is the whole test for
belonging here.

A `CommandOption` says `type: 'string'` or `type: 'boolean'`. It has no way to say "a path, or
`{ file, constant }`" or "a shell command, or a function, or a list of either" - so these four
are written out, intersected with the derived ones by `CommandContribution`, and the key still
has exactly one owner. Everything above that *is* expressible is declared as an option instead:
`Extra` is the escape hatch, not the default.

**It is also the one interface in the tree holding both kinds of function**, so the value/step
split is made here by hand, key by key. `stamp` is a **value**, so it is a `ConfigValue` and may
be written as a function evaluated while the config resolves. The three slots are **steps**: they
already take a function and it means something else - code `version` calls when the write
happens, with a `RunStepContext`. Wrapping one would accept a value function where a step is what
actually runs.

A new key here goes on one side or the other, and the two mistakes are not symmetric: forgetting
`ConfigValue` on a value key is benign (it simply cannot be written as a function yet, which is
where every key started), while putting it on a step key is not. That asymmetry is why nothing
wraps these automatically - see `CommandConfigFromMetadata` for the half that can be, because an
option's value is a value by construction.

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

 Stamping the source, not the build output: a build-time rewrite leaves the checked-in file
 claiming a placeholder, so anything running from source reports that placeholder, git never
 records the released version, and the rewrite has to be redone on every build.

</td>
</tr>
</tbody>
</table>
