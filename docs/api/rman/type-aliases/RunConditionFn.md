[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunConditionFn

# RunConditionFn

```ts
type RunConditionFn = (context) => boolean | Promise<boolean>;
```

A `run.<script>.if` written as JavaScript, deciding whether the script runs for this package.

The string form is a small closed grammar (`changed and not private`) which cannot express an
arbitrary condition, and a `${{ }}` one is frozen at config-load time. This is evaluated per
package, when the run reaches it - the same context a step gets.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`context`

</td>
<td>

[`RunStepContext`](../interfaces/RunStepContext.md)

</td>
</tr>
</tbody>
</table>

## Returns

`boolean` \| `Promise`\<`boolean`\>
