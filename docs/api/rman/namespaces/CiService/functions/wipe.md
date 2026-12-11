[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / wipe

# wipe()

```ts
function wipe(dirname): Promise<string[]>;
```

Deletes `node_modules` and any known lockfile directly under `dirname`. Returns the names
 that actually existed (and were removed), so the caller can log only those.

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

`dirname`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`string`[]\>
