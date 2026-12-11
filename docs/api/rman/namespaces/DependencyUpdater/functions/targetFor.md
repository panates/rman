[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / targetFor

# targetFor()

```ts
function targetFor(settings, name): object;
```

The largest move `settings` allow for the dependency `name`, and the key that said so - the
**last** `deps.targets` glob matching it, else `deps.target`.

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

`settings`

</td>
<td>

[`Settings`](../interfaces/Settings.md)

</td>
</tr>
<tr>
<td>

`name`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`from`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`size`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>
