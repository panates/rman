[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Resolved

# Resolved\<T\>

```ts
type Resolved<T> = T extends RunStepFn | RunConditionFn ? T : T extends (ctx) => infer R ? R : T extends object ? { [K in keyof T]: K extends CodeSubtree ? T[K] : Resolved<T[K]> } : T;
```

The same config **after** it resolves: every `ConfigValue<T>` is just `T`, because
`interpolateConfig` has already called it.

**This is the half that lets `RmanConfig` be the author's type.** One type cannot answer both
"what may I write?" (a function is fine - rman calls it) and "what do I get?" (never a function -
it was already called), so it used to answer only the second, and writing a value function was a
compile error the docs themselves committed. Widening `RmanConfig` alone just moves the problem:
measured, six read sites needed a cast. The author's type widens and the *reader's* is computed
from it - one derived type, applied at `Package.config`, rather than a second one to keep in step
by hand.

**Two guards, and each was measured by leaving it out.**

- **Steps are named first.** A value function is recognised by its parameter, and
  `ConfigValueContext` carries an index signature - so `RunStepFn` is assignable to it and a
  `run.build.exec` function collapsed to its *return type*, leaving `RunService` nothing to call.
- **`CODE_SUBTREES` is skipped, at every level.** `plugins`/`commands`/`publishTargets` hold code
  all the way down, and the selector index (`[selector]: RmanConfig`) re-enters the config, so a
  top-level-only guard misses the copy inside a `"[*]"` block. Left out, the walk reached
  `Plugin.manifestProvider.versionScheme` and rewrote its **methods**: `smallestBump(): string`
  became `string`, `bumpFor`/`isValid`/`compare`/`next` became `{}`. A function with *fewer*
  parameters is assignable to one with more, so a zero-argument method matches the value-function
  pattern - which makes this transform unsafe over any object carrying methods, and the guard the
  only thing keeping one out of its way.

Both lists are the runtime's own (`STEP_PATHS`' function types, `CODE_SUBTREES` itself), so the
type follows the rule rather than restating it - the drift `ScopedVars` already demonstrated is
not available here.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-t"></a> `T`

</td>
</tr>
</tbody>
</table>
