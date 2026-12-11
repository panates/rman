[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / Provider

# Provider

```ts
type Provider = (dir) => string[] | undefined;
```

**Where one directory's own child packages are** - the directories immediately below it that
hold a package, as absolute paths. `undefined` for "this is not a directory I recognize".

A provider answers for one directory, not for the repository, and returns its children, not its
descendants: the core recurses into each answer (see `walk`).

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

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`[] \| `undefined`
