[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / skipReasonFor

# skipReasonFor()

```ts
function skipReasonFor(pkg, target): string | undefined;
```

Why `target` would leave `pkg` alone, or `undefined` when it would publish it:
 `.rmanrc "publish.skip"`, which excludes a package from every target, and then the target's own
 `skipReason`.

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

`pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
</tr>
<tr>
<td>

`target`

</td>
<td>

[`PublishTarget`](../interfaces/PublishTarget.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
