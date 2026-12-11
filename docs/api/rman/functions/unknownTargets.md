[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / unknownTargets

# unknownTargets()

```ts
function unknownTargets(app, pkg): string[];
```

Names in a package's `publish.target` that no registered target answers to - a misconfiguration
 that used to be caught by a `choices: ['npm', 'docker']` the core can no longer write down.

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

`app`

</td>
<td>

[`RmanApplication`](../classes/RmanApplication.md)

</td>
</tr>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string`[]
