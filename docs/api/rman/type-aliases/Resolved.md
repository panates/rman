[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Resolved

# Resolved\<T\>

```ts
type Resolved<T> = T extends RunStepFn | RunConditionFn ? T : T extends (ctx) => infer R ? R : T extends object ? { [K in keyof T]: K extends CodeSubtree ? T[K] : Resolved<T[K]> } : T;
```

The same config **after** it resolves: every `ConfigValue<T>` is just `T`, because
`interpolateConfig` has already called it. Step functions (`RunStepFn`, `RunConditionFn`) and
the code subtrees (`plugins`, `platforms`, `commands`, `publishTargets`) are left as they are.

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
