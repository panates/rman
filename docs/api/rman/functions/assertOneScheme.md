[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / assertOneScheme

# assertOneScheme()

```ts
function assertOneScheme(schemes, group): void;
```

Refuses a group whose packages do not agree on a scheme. `group` names the group in the error.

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

`schemes`

</td>
<td>

`object`[]

</td>
</tr>
<tr>
<td>

`group`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`void`

## Throws

Error when two entries of `schemes` use schemes with different names.
