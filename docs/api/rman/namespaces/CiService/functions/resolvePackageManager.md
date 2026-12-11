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
<th align="left">Description</th>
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
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`cliValue?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

A value from the command line. It wins over everything else.

</td>
</tr>
</tbody>
</table>

## Returns

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

## Throws

Error when `.rmanrc "packageManager"` is a bare string instead of `{ node: ... }`.

## Throws

Error when `"packageManager.node"` is not one of [CiService.PACKAGE\_MANAGERS](../variables/PACKAGE_MANAGERS.md).

## Throws

Error when the lockfile lookup finds two package managers' lockfiles in one directory.
