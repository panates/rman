[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunStepObject

# RunStepObject

One step written as an object, which is how a step says something *about itself* - today, whether
it has to wait for the package's dependencies.

```yml
run:
  build:
    before:
      - { topo: false, command: eslint . }   # nothing to wait for
    exec: { topo: true, command: tsc -b }    # cannot start before the dependencies are built
```

`command` is the step itself and takes the same two forms the plain value does - a shell command
or a function - so the object adds the marker and takes nothing away. An unknown key is refused
rather than ignored.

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

<a id="property-command"></a> `command?`

</td>
<td>

`string` \| [`RunStepFn`](../type-aliases/RunStepFn.md)

</td>
<td>

What the step runs: a shell command, or a function ([`RunStepFn`](#RunStepFn)), exactly as the
plain value form. `${{ }}` in a string is interpolated as usual.

</td>
</tr>
<tr>
<td>

<a id="property-if"></a> `if?`

</td>
<td>

`string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md)

</td>
<td>

Whether this one step runs, asked when its turn comes - the same two forms
`run.<script>.if` takes: a condition (`changed`, `dirty and not committed`) or a function
handed the step's context. A step that says no is passed over, and the ones after it still
run.

**Example**

```ts
// lint the package only when the build was started inside it
{ if: ({ scopedTo }) => !!scopedTo, command: 'rman lint' }
```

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

Whether this step waits for every package this one depends on to finish - a `tsc -b` cannot
start before the packages it compiles against are built, while an `eslint .` beside it has
nothing to wait for.

**The wait is for a dependency's whole script, so the *first* `true` is where the package
actually blocks.** A later `topo: false` changes nothing about when its step runs.

**The barrier is the first step marked `true`; with none, the first unmarked step**, which
takes `run.<script>.topo` - on by default. A `false` frees its own step only, so a script waits
nowhere only when every step says `false`. A package's own script replacing a marked `exec`
(an npm `build`) keeps that mark. `run.<script>.topo: false` and `--no-topo` still turn
ordering off outright.

Only in `run.<script>`; the key is refused in a `version` hook.

</td>
</tr>
</tbody>
</table>
