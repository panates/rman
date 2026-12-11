[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / resolvePackageManager

# resolvePackageManager()

```ts
function resolvePackageManager(pkg, cliValue?): "npm" | "yarn" | "pnpm" | "bun";
```

The package manager `pkg` uses: `cliValue` when given, else its `.rmanrc "packageManager.node"`,
else the one its lockfile belongs to (`detectPackageManager`), else `npm`. Pass the repository
for the one the repository installs with.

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`cliValue?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
</tr>
</tbody>
</table>

## Returns

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`
