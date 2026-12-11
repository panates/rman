[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / write

# write()

```ts
function write(
   app, 
   dir, 
   manifest
): void;
```

Writes through whichever provider recognizes `dir`. Throws when none does: a write that lands
 nowhere is worse than one that fails, since the caller has already decided the new version.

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

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
</tr>
<tr>
<td>

`dir`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`manifest`

</td>
<td>

[`Manifest`](../../../interfaces/Manifest.md)

</td>
</tr>
</tbody>
</table>

## Returns

`void`
