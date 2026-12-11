[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RunStepFn

# RunStepFn

```ts
type RunStepFn = (context) => void | Promise<void>;
```

A step written as JavaScript. **Failure is a throw** - the return value means nothing, exactly as
a non-zero exit is what fails a shell step and what `runBin` rejects on. A step that can report
trouble only by returning something nobody reads is a step that passes while doing nothing.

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

`void` \| `Promise`\<`void`\>
