[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / GetSystemInfo

# GetSystemInfo

```ts
type GetSystemInfo = (options?) => Promise<SystemInfo>;
```

The shape of `getSystemInfo` - named so a plugin can wrap it without restating the signature
 (see the `node` built-in's `augmentSystemInfo`).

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

`options?`

</td>
<td>

[`Options`](../interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`SystemInfo`](SystemInfo.md)\>
