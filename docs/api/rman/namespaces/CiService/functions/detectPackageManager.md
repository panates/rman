[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / detectPackageManager

# detectPackageManager()

```ts
function detectPackageManager(pkg): "npm" | "yarn" | "pnpm" | "bun" | undefined;
```

The package manager whose lockfile sits nearest `pkg` - its own directory, then each one above
it up to the repository root - or `undefined` when there is none. Throws when the nearest
directory holding a lockfile holds two package managers' lockfiles, naming them.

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
</tbody>
</table>

## Returns

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"` \| `undefined`

## Throws

Error when the nearest directory with a lockfile holds lockfiles of two package managers.
