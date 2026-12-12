[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SystemInfo](../README.md) / getSystemInfo

# getSystemInfo()

```ts
function getSystemInfo(options?): Promise<SystemInfo>;
```

What this machine is, in terms true of any repository: OS, CPU, memory, shell, Node, git.
`options.envinfo` categories are merged over these. A binary that was asked for but is not
installed is reported as `"Not Found"` rather than left out.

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

`Promise`\<[`SystemInfo`](../type-aliases/SystemInfo.md)\>
