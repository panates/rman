[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / withCapturedConsole

# withCapturedConsole()

```ts
function withCapturedConsole<T>(onLine, fn): Promise<T>;
```

Runs `fn` with `console` captured into `onLine`, and leaves the real `console` behind when the
last concurrent step is done.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-t"></a> `T`

</td>
</tr>
</tbody>
</table>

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

`onLine`

</td>
<td>

(`line`, `stream?`) => `void`

</td>
</tr>
<tr>
<td>

`fn`

</td>
<td>

() => `T` \| `Promise`\<`T`\>

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`T`\>
