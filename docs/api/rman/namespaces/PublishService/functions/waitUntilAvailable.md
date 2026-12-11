[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / waitUntilAvailable

# waitUntilAvailable()

```ts
function waitUntilAvailable(
   entries, 
   options?, 
   deps?
): Promise<Entry[]>;
```

Asks each package's registry, every `intervalMs`, whether it serves the version just published,
until all of them do or `timeoutMs` passes. Returns the entries still missing - none when every
version showed up.

A staged entry is not waited for: it stays in npm's queue until a maintainer approves it, which
no wait in a release job can outlast.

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

`entries`

</td>
<td>

[`Entry`](../interfaces/Entry.md)[]

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`WaitOptions`](../interfaces/WaitOptions.md)

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../interfaces/Deps.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`Entry`](../interfaces/Entry.md)[]\>
