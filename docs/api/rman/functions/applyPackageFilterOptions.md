[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / applyPackageFilterOptions

# applyPackageFilterOptions()

```ts
function applyPackageFilterOptions<T>(cmd): Argv<T>;
```

Adds `--scope`/`--ignore`/`--platform`/`--deps`/`--dependents` to a yargs builder, the same
 shape and describe text in every command that supports them.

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

`cmd`

</td>
<td>

`Argv`\<`T`\>

</td>
</tr>
</tbody>
</table>

## Returns

`Argv`\<`T`\>
