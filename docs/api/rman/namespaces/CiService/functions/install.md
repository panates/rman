[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / install

# install()

```ts
function install(repository, options?): Promise<void>;
```

`rman install`: one install at the repository root, with the repository's own package manager
(`resolvePackageManager`) - nothing is deleted first, which is what sets it apart from
`reinstall`.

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

`repository`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`InstallOptions`](../interfaces/InstallOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>

## Throws

Error when the package manager cannot be resolved (see [CiService.resolvePackageManager](resolvePackageManager.md)),
or when an option has no spelling for it (see [CiService.installArgv](installArgv.md)).
