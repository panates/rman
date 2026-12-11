[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / registryOf

# registryOf()

```ts
function registryOf(pkg): string | undefined;
```

The registry `pkg` publishes to when the run names none - its `publishConfig.registry` - or
 `undefined` to let npm resolve `.npmrc` itself. Pass it to `npmViewPackage` to ask the registry
 the publish will use.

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

[`Package`](../../../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
